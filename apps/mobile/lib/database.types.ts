/**
 * Minimal hand-authored types matching the CIRCL Supabase schema.
 * Run `supabase gen types typescript` to regenerate from the live DB.
 */

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, 'created_at'>
        Update: Partial<Omit<Profile, 'id' | 'created_at'>>
      }
      circles: {
        Row: Circle
        Insert: Omit<Circle, 'id' | 'created_at'>
        Update: Partial<Omit<Circle, 'id' | 'created_at'>>
      }
      circle_members: {
        Row: CircleMember
        Insert: Omit<CircleMember, 'joined_at'>
        Update: never
      }
      drops: {
        Row: Drop
        Insert: Omit<Drop, 'id' | 'created_at'>
        Update: Partial<Pick<Drop, 'reactions'>>
      }
      reactions: {
        Row: ReactionRow
        Insert: Omit<ReactionRow, 'id' | 'created_at'>
        Update: never
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      drop_type: 'text' | 'photo' | 'voice'
    }
  }
}

export interface Profile {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export interface Circle {
  id: string
  name: string
  description: string | null
  topic: string
  emoji: string
  created_by: string
  created_at: string
  is_private: boolean
  member_count: number
}

export interface CircleMember {
  circle_id: string
  user_id: string
  streak: number
  longest_streak: number
  last_drop_date: string | null
  joined_at: string
}

export interface Drop {
  id: string
  circle_id: string
  user_id: string
  type: 'text' | 'photo' | 'voice'
  text_content: string | null
  media_url: string | null
  duration_seconds: number | null
  reactions: Record<string, string[]>
  created_at: string
}

export interface ReactionRow {
  id: string
  drop_id: string
  user_id: string
  emoji: string
  created_at: string
}

/** Extended types used in the UI — joins data from multiple tables */
export interface DropWithAuthor extends Drop {
  author: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>
}

export interface CircleWithMyMembership extends Circle {
  my_streak: number
  my_longest_streak: number
  last_drop_date: string | null
  has_dropped_today: boolean
}
