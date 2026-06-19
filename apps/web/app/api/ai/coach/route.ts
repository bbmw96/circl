import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { generateCircleCoaching } from '@/lib/anthropic'
import type { Database } from '@/lib/database.types'

export async function GET(request: NextRequest) {
  const circleId = request.nextUrl.searchParams.get('circleId')
  if (!circleId) return NextResponse.json({ error: 'Missing circleId' }, { status: 400 })

  const cookieStore = await cookies()
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const [{ data: circle }, { data: drops }] = await Promise.all([
    supabase.from('circles').select('name, goal').eq('id', circleId).single(),
    supabase
      .from('daily_drops')
      .select('content, created_at, profiles(username)')
      .eq('circle_id', circleId)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false }),
  ])

  if (!circle || !drops?.length) {
    return NextResponse.json({ insight: null })
  }

  const recentDrops = drops.map(d => ({
    member: (d.profiles as { username: string } | null)?.username ?? 'Someone',
    content: d.content ?? '[media drop]',
    date: new Date(d.created_at).toLocaleDateString('en-GB', { weekday: 'short' }),
  }))

  const insight = await generateCircleCoaching(circle.name, circle.goal, recentDrops)

  return NextResponse.json({ insight })
}
