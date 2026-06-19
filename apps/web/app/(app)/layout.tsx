import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/database.types'

async function getUser() {
  const cookieStore = await cookies()
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

function CirclLogo() {
  return (
    <svg width="24" height="24" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="13" cy="13" r="11" fill="#E8A838" opacity="0.9" />
      <circle cx="23" cy="13" r="11" fill="#1A6B8A" opacity="0.85" />
      <circle cx="18" cy="22" r="11" fill="#4ECCA3" opacity="0.8" />
    </svg>
  )
}

const navItems = [
  { href: '/app/dashboard', icon: '⭕', label: 'My Circles' },
  { href: '/app/drop/new', icon: '📸', label: 'Daily Drop' },
  { href: '/app/discover', icon: '🔍', label: 'Discover' },
  { href: '/app/profile', icon: '👤', label: 'Profile' },
]

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-midnight flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-60 border-r border-white/6 px-4 py-6 shrink-0 fixed h-full">
        <Link href="/app/dashboard" className="flex items-center gap-2 font-extrabold text-lg text-frost mb-10 px-2">
          <CirclLogo />
          CIRCL
        </Link>

        <nav className="flex-1 space-y-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-frost/55 hover:text-frost hover:bg-white/5 transition-all font-medium text-sm"
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/6 pt-4">
          <Link
            href="/app/drop/new"
            className="flex items-center justify-center gap-2 bg-amber text-midnight font-bold text-sm py-3 rounded-xl hover:bg-amber/90 transition-colors"
          >
            <span>📸</span> Drop now
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-60 pb-20 md:pb-0">
        {children}
      </main>

      {/* Bottom nav — mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-midnight/95 backdrop-blur border-t border-white/8 flex items-center justify-around px-2 py-3 z-50">
        {navItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 text-frost/45 hover:text-frost transition-colors px-3"
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-xs font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}
