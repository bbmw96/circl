'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

type Circle = Database['public']['Tables']['circles']['Row'] & {
  circle_members: { count: number }[]
  streak: number
  my_drop_today: boolean
}

function StreakBadge({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 bg-amber/10 border border-amber/20 text-amber text-xs font-bold px-2.5 py-1 rounded-full">
      🔥 {count} day{count !== 1 ? 's' : ''}
    </span>
  )
}

function CircleCard({ circle }: { circle: Circle }) {
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="relative bg-white/3 border border-white/8 rounded-2xl p-5 hover:border-white/16 transition-all cursor-pointer"
    >
      <Link href={`/app/circle/${circle.id}`} className="block">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-xl bg-white/5 border border-white/10"
              aria-hidden="true"
            >
              {circle.emoji}
            </div>
            <div>
              <h3 className="font-bold text-frost text-sm">{circle.name}</h3>
              <p className="text-frost/40 text-xs">{circle.goal}</p>
            </div>
          </div>
          <StreakBadge count={circle.streak} />
        </div>

        {!circle.my_drop_today && (
          <div className="mt-3 bg-amber/8 border border-amber/20 rounded-xl px-4 py-2.5 flex items-center justify-between">
            <span className="text-amber text-xs font-semibold">You haven&apos;t dropped today</span>
            <span className="text-amber text-xs">Drop now →</span>
          </div>
        )}

        {circle.my_drop_today && (
          <div className="mt-3 bg-mint/8 border border-mint/20 rounded-xl px-4 py-2.5">
            <span className="text-mint text-xs font-semibold">✓ Dropped today</span>
          </div>
        )}
      </Link>
    </motion.div>
  )
}

export default function DashboardPage() {
  const [circles, setCircles] = useState<Circle[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('circle_members')
        .select(`
          circles (
            *,
            circle_members (count)
          )
        `)
        .eq('user_id', user.id)

      if (data) {
        const rawCircles = data.flatMap(d => d.circles ? [d.circles] : []) as unknown as Circle[]
        setCircles(rawCircles)
      }
      setLoading(false)
    }
    load()
  }, [supabase])

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const droppedToday = circles.filter(c => c.my_drop_today).length
  const needDrop = circles.filter(c => !c.my_drop_today)

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <div className="mb-8">
        <p className="text-frost/35 text-sm mb-1">{today}</p>
        <h1 className="text-3xl font-black text-frost">
          {droppedToday === circles.length && circles.length > 0
            ? 'All done today. 🎉'
            : needDrop.length > 0
            ? `${needDrop.length} circle${needDrop.length > 1 ? 's' : ''} waiting for you.`
            : 'Your circles'}
        </h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-white/3 border border-white/6 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : circles.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="text-6xl mb-6">⭕</div>
          <h2 className="text-xl font-bold text-frost mb-3">No circles yet</h2>
          <p className="text-frost/40 mb-8">Create your first circle or join an existing one.</p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/app/circle/new"
              className="bg-amber text-midnight font-bold px-6 py-3 rounded-full hover:bg-amber/90 transition-colors"
            >
              Create a circle
            </Link>
            <Link
              href="/app/discover"
              className="border border-white/15 text-frost/70 font-medium px-6 py-3 rounded-full hover:border-white/30 transition-colors"
            >
              Discover circles
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {circles.map((circle, i) => (
            <motion.div
              key={circle.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <CircleCard circle={circle} />
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="pt-4"
          >
            <Link
              href="/app/circle/new"
              className="flex items-center justify-center gap-2 border border-dashed border-white/15 rounded-2xl py-5 text-frost/35 hover:text-frost/60 hover:border-white/25 transition-all text-sm font-medium"
            >
              <span>+</span> Start a new circle
            </Link>
          </motion.div>
        </div>
      )}
    </div>
  )
}
