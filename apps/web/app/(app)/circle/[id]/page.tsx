'use client'

import { useEffect, useState, use } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'

type Drop = Database['public']['Tables']['daily_drops']['Row'] & {
  profiles: { username: string; avatar_url: string | null } | null
}

type Circle = Database['public']['Tables']['circles']['Row'] & {
  streak: number
  member_count: number
}

const REACTIONS = ['❤️', '🔥', '💪', '👏', '🎉']

function AIInsightCard({ insight }: { insight: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-blue-500/10 to-mint/8 border border-blue-400/20 rounded-2xl p-5 mb-6"
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-blue-400 text-sm font-bold">🧠 AI Circle Coach</span>
        <span className="text-frost/25 text-xs">This week</span>
      </div>
      <p className="text-frost/75 text-sm leading-relaxed">{insight}</p>
    </motion.div>
  )
}

function DropCard({ drop }: { drop: Drop }) {
  const [reactions, setReactions] = useState<Record<string, number>>({})
  const [myReaction, setMyReaction] = useState<string | null>(null)
  const supabase = createClient()

  function toggleReaction(emoji: string) {
    if (myReaction === emoji) {
      setMyReaction(null)
      setReactions(prev => ({ ...prev, [emoji]: (prev[emoji] || 1) - 1 }))
    } else {
      if (myReaction) {
        setReactions(prev => ({ ...prev, [myReaction]: (prev[myReaction] || 1) - 1 }))
      }
      setMyReaction(emoji)
      setReactions(prev => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }))
    }
    void supabase.from('reactions').upsert({ drop_id: drop.id, emoji, created_at: new Date().toISOString() })
  }

  const posted = new Date(drop.created_at)
  const timeAgo = new Intl.RelativeTimeFormat('en-GB', { numeric: 'auto' }).format(
    Math.round((posted.getTime() - Date.now()) / 60000),
    'minutes'
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/3 border border-white/8 rounded-2xl p-5"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-amber/20 flex items-center justify-center text-sm font-bold text-amber">
          {drop.profiles?.username?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div>
          <div className="text-frost text-sm font-semibold">{drop.profiles?.username ?? 'Unknown'}</div>
          <div className="text-frost/30 text-xs">{timeAgo}</div>
        </div>
      </div>

      {drop.type === 'text' && (
        <p className="text-frost/80 leading-relaxed mb-4">{drop.content}</p>
      )}
      {drop.type === 'photo' && drop.media_url && (
        <img
          src={drop.media_url}
          alt="Daily drop"
          className="w-full rounded-xl mb-4 object-cover max-h-64"
        />
      )}
      {drop.type === 'voice' && drop.media_url && (
        <audio controls src={drop.media_url} className="w-full mb-4" />
      )}
      {drop.content && drop.type !== 'text' && (
        <p className="text-frost/60 text-sm mb-4">{drop.content}</p>
      )}

      <div className="flex gap-2 flex-wrap">
        {REACTIONS.map(emoji => (
          <button
            key={emoji}
            onClick={() => toggleReaction(emoji)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
              myReaction === emoji
                ? 'bg-amber/15 border-amber/40 text-amber'
                : 'bg-white/5 border-white/8 text-frost/50 hover:border-white/20 hover:text-frost/80'
            }`}
          >
            {emoji} {reactions[emoji] ? <span className="text-xs">{reactions[emoji]}</span> : null}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

export default function CirclePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [circle, setCircle] = useState<Circle | null>(null)
  const [drops, setDrops] = useState<Drop[]>([])
  const [aiInsight, setAiInsight] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const isMonday = new Date().getDay() === 1

  useEffect(() => {
    async function load() {
      const [{ data: circleData }, { data: dropsData }] = await Promise.all([
        supabase.from('circles').select('*').eq('id', id).single(),
        supabase
          .from('daily_drops')
          .select('*, profiles(username, avatar_url)')
          .eq('circle_id', id)
          .order('created_at', { ascending: false })
          .limit(50),
      ])

      if (circleData) setCircle(circleData as Circle)
      if (dropsData) setDrops(dropsData as Drop[])

      if (isMonday && circleData) {
        const res = await fetch(`/api/ai/coach?circleId=${id}`)
        const data = await res.json() as { insight?: string }
        if (data.insight) setAiInsight(data.insight)
      }

      setLoading(false)
    }
    load()
  }, [id, supabase, isMonday])

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-8">
        <div className="h-8 bg-white/5 rounded-xl w-40 mb-4 animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-36 bg-white/3 rounded-2xl animate-pulse" />)}
        </div>
      </div>
    )
  }

  if (!circle) return null

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link href="/app/dashboard" className="text-frost/35 text-sm hover:text-frost/60 transition-colors mb-2 block">
            ← My circles
          </Link>
          <h1 className="text-2xl font-black text-frost flex items-center gap-2">
            {circle.emoji} {circle.name}
          </h1>
          <p className="text-frost/40 text-sm mt-1">{circle.goal}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black text-amber">🔥 {circle.streak}</div>
          <div className="text-frost/35 text-xs">day streak</div>
        </div>
      </div>

      <Link
        href={`/app/drop/new?circleId=${id}`}
        className="flex items-center justify-center gap-2 bg-amber text-midnight font-bold py-3.5 rounded-xl hover:bg-amber/90 transition-colors mb-6 text-sm"
      >
        📸 Post today&apos;s drop
      </Link>

      {isMonday && aiInsight && <AIInsightCard insight={aiInsight} />}

      <div className="space-y-4">
        {drops.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-frost/30">No drops yet. Be the first to check in today.</p>
          </div>
        ) : (
          drops.map(drop => <DropCard key={drop.id} drop={drop} />)
        )}
      </div>
    </div>
  )
}
