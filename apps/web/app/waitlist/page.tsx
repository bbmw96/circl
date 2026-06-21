'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function WaitlistPage() {
  const [step, setStep] = useState<'form' | 'done'>('form')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)

  const goals = [
    { emoji: '🏃', label: 'Fitness & health' },
    { emoji: '📚', label: 'Learning a skill' },
    { emoji: '✍️', label: 'Creative practice' },
    { emoji: '💼', label: 'Building something' },
    { emoji: '🧘', label: 'Mental wellbeing' },
    { emoji: '💰', label: 'Financial goals' },
  ]

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 800))
    setStep('done')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-midnight flex flex-col items-center justify-center px-6 py-16">
      <Link href="/" className="text-frost/30 text-sm hover:text-frost/60 transition-colors mb-12">
        ← Back to CIRCL
      </Link>

      {step === 'done' ? (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center max-w-md"
        >
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-black text-frost mb-3">You&apos;re on the list.</h1>
          <p className="text-frost/50 leading-relaxed mb-6">
            We&apos;re onboarding circles carefully: quality over quantity. We&apos;ll reach out
            to <strong className="text-frost/80">{email}</strong> as soon as your circle can start.
          </p>
          <div className="bg-white/4 border border-white/8 rounded-2xl p-5 text-left">
            <p className="text-frost/50 text-sm mb-3">While you wait:</p>
            <ul className="space-y-2 text-sm text-frost/70">
              <li>💬 Think about who you&apos;d invite to your circle (3–7 people)</li>
              <li>🎯 Write down your shared goal in one sentence</li>
              <li>📱 Follow <a href="https://instagram.com/circl.app" className="text-amber hover:underline">@circl.app</a> for updates</li>
            </ul>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <h1 className="text-4xl font-black text-frost mb-2">Join the waitlist.</h1>
          <p className="text-frost/45 mb-8">Be first in. No spam, just your circle invite.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your first name"
              required
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-frost placeholder-frost/25 focus:outline-none focus:border-amber/40 transition-colors"
            />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-frost placeholder-frost/25 focus:outline-none focus:border-amber/40 transition-colors"
            />

            <div>
              <p className="text-frost/40 text-sm mb-3">What&apos;s the goal you most want a circle for?</p>
              <div className="grid grid-cols-2 gap-2">
                {goals.map(g => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setGoal(g.label)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all text-left ${
                      goal === g.label
                        ? 'bg-amber/10 border-amber/40 text-amber'
                        : 'bg-white/3 border-white/8 text-frost/55 hover:border-white/20 hover:text-frost/80'
                    }`}
                  >
                    <span>{g.emoji}</span> {g.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email || !name}
              className="w-full bg-amber text-midnight font-bold py-4 rounded-2xl hover:bg-amber/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining...' : 'Join the waitlist →'}
            </button>
          </form>

          <p className="text-frost/25 text-xs text-center mt-5">
            No spam. One email when your circle can start. That&apos;s it.
          </p>
        </motion.div>
      )}
    </div>
  )
}
