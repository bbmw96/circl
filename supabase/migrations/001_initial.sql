-- CIRCL Database Schema v1.0
-- All timestamps in UTC. Row-Level Security enabled on all tables.

-- ================================================================
-- EXTENSIONS
-- ================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pg_cron";

-- ================================================================
-- PROFILES (extends auth.users)
-- ================================================================
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  username    text not null unique check (length(username) >= 2 and length(username) <= 30),
  avatar_url  text,
  bio         text check (length(bio) <= 160),
  created_at  timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on profiles for select to authenticated using (true);

create policy "Users can update their own profile"
  on profiles for update to authenticated using (auth.uid() = id);

-- Auto-create profile on sign-up
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, username)
  values (
    new.id,
    new.email,
    split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ================================================================
-- CIRCLES
-- ================================================================
create table circles (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null check (length(name) >= 2 and length(name) <= 60),
  goal            text not null check (length(goal) >= 5 and length(goal) <= 120),
  description     text check (length(description) <= 300),
  emoji           text not null default '⭕',
  streak          integer not null default 0 check (streak >= 0),
  rest_days_used  integer not null default 0 check (rest_days_used >= 0 and rest_days_used <= 2),
  created_by      uuid not null references profiles(id),
  created_at      timestamptz not null default now()
);

alter table circles enable row level security;

create policy "Members can view their circles"
  on circles for select to authenticated
  using (
    exists (
      select 1 from circle_members
      where circle_id = circles.id and user_id = auth.uid()
    )
  );

create policy "Authenticated users can create circles"
  on circles for insert to authenticated with check (created_by = auth.uid());

create policy "Owners can update their circles"
  on circles for update to authenticated
  using (created_by = auth.uid());

-- ================================================================
-- CIRCLE MEMBERS
-- ================================================================
create table circle_members (
  id          uuid primary key default uuid_generate_v4(),
  circle_id   uuid not null references circles(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  role        text not null default 'member' check (role in ('owner', 'member')),
  joined_at   timestamptz not null default now(),
  unique (circle_id, user_id)
);

alter table circle_members enable row level security;

create policy "Members can see who is in their circles"
  on circle_members for select to authenticated
  using (
    exists (
      select 1 from circle_members cm2
      where cm2.circle_id = circle_members.circle_id and cm2.user_id = auth.uid()
    )
  );

create policy "Owners can add members"
  on circle_members for insert to authenticated
  with check (
    exists (
      select 1 from circle_members
      where circle_id = circle_members.circle_id
        and user_id = auth.uid()
        and role = 'owner'
    )
    or user_id = auth.uid()  -- Users can join via invite link
  );

-- ================================================================
-- DAILY DROPS
-- ================================================================
create table daily_drops (
  id          uuid primary key default uuid_generate_v4(),
  circle_id   uuid not null references circles(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  type        text not null check (type in ('text', 'photo', 'voice')),
  content     text check (length(content) <= 200),
  media_url   text,
  created_at  timestamptz not null default now(),
  -- One drop per user per circle per calendar day (UTC)
  unique (circle_id, user_id, (created_at::date))
);

alter table daily_drops enable row level security;

create policy "Circle members can view drops in their circles"
  on daily_drops for select to authenticated
  using (
    exists (
      select 1 from circle_members
      where circle_id = daily_drops.circle_id and user_id = auth.uid()
    )
  );

create policy "Members can insert their own drops"
  on daily_drops for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from circle_members
      where circle_id = daily_drops.circle_id and user_id = auth.uid()
    )
  );

-- ================================================================
-- REACTIONS
-- ================================================================
create table reactions (
  id          uuid primary key default uuid_generate_v4(),
  drop_id     uuid not null references daily_drops(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  emoji       text not null check (emoji in ('❤️', '🔥', '💪', '👏', '🎉')),
  created_at  timestamptz not null default now(),
  unique (drop_id, user_id)
);

alter table reactions enable row level security;

create policy "Circle members can see reactions on drops they can see"
  on reactions for select to authenticated
  using (
    exists (
      select 1 from daily_drops dd
      join circle_members cm on cm.circle_id = dd.circle_id
      where dd.id = reactions.drop_id and cm.user_id = auth.uid()
    )
  );

create policy "Members can react to drops in their circles"
  on reactions for insert to authenticated
  with check (user_id = auth.uid());

create policy "Members can remove their reactions"
  on reactions for delete to authenticated using (user_id = auth.uid());

-- ================================================================
-- NOTIFICATIONS
-- ================================================================
create table notifications (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references profiles(id) on delete cascade,
  type        text not null check (type in ('reaction', 'drop_reminder', 'ai_insight', 'circle_invite')),
  data        jsonb not null default '{}',
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

alter table notifications enable row level security;

create policy "Users can see their own notifications"
  on notifications for select to authenticated using (user_id = auth.uid());

create policy "Users can mark their own notifications as read"
  on notifications for update to authenticated using (user_id = auth.uid());

-- ================================================================
-- STREAK CALCULATION FUNCTION
-- Runs via pg_cron daily at 23:50 UTC
-- ================================================================
create or replace function update_circle_streaks()
returns void language plpgsql security definer as $$
declare
  circle_rec record;
  yesterday  date := current_date - 1;
  member_count int;
  dropped_count int;
begin
  for circle_rec in select id from circles loop
    -- Count active members
    select count(*) into member_count
    from circle_members where circle_id = circle_rec.id;

    -- Count members who dropped yesterday
    select count(distinct user_id) into dropped_count
    from daily_drops
    where circle_id = circle_rec.id
      and created_at::date = yesterday;

    -- If all members dropped: increment streak
    -- If any member missed AND no rest day: reset streak
    if dropped_count = member_count and member_count > 0 then
      update circles set streak = streak + 1 where id = circle_rec.id;
    elsif dropped_count < member_count then
      -- Use a rest day if available
      if (select rest_days_used from circles where id = circle_rec.id) < 2 then
        update circles
        set rest_days_used = rest_days_used + 1
        where id = circle_rec.id;
        -- Notify circle of rest day use
        insert into notifications (user_id, type, data)
        select cm.user_id, 'drop_reminder',
          jsonb_build_object('circle_id', circle_rec.id, 'message', 'Rest day used — keep going tomorrow!')
        from circle_members cm where cm.circle_id = circle_rec.id;
      else
        -- Reset streak
        update circles set streak = 0, rest_days_used = 0 where id = circle_rec.id;
      end if;
    end if;
  end loop;
end;
$$;

-- Schedule streak updates daily at 23:50 UTC
select cron.schedule('update-streaks', '50 23 * * *', 'select update_circle_streaks()');

-- Reset rest_days_used at start of each month
select cron.schedule(
  'reset-rest-days',
  '0 0 1 * *',
  'update circles set rest_days_used = 0'
);

-- ================================================================
-- STORAGE BUCKETS
-- ================================================================
-- Run in Supabase dashboard or via CLI:
-- supabase storage create drops --public

-- ================================================================
-- REALTIME
-- Enable realtime on daily_drops so circle feeds update live
-- ================================================================
alter publication supabase_realtime add table daily_drops;
alter publication supabase_realtime add table reactions;
alter publication supabase_realtime add table notifications;

-- ================================================================
-- INDEXES
-- ================================================================
create index idx_daily_drops_circle_date on daily_drops(circle_id, (created_at::date) desc);
create index idx_daily_drops_user on daily_drops(user_id, created_at desc);
create index idx_circle_members_user on circle_members(user_id);
create index idx_circle_members_circle on circle_members(circle_id);
create index idx_reactions_drop on reactions(drop_id);
create index idx_notifications_user_unread on notifications(user_id, read, created_at desc);
