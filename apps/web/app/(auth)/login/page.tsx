'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

function CirclLogo() {
  return (
    <svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="13" cy="13" r="11" fill="#E8A838" opacity="0.9" />
      <circle cx="23" cy="13" r="11" fill="#1A6B8A" opacity="0.85" style={{ mixBlendMode: 'screen' }} />
      <circle cx="18" cy="22" r="11" fill="#4ECCA3" opacity="0.8" style={{ mixBlendMode: 'screen' }} />
    </svg>
  )
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${location.origin}/app/dashboard`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSent(true)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-midnight flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-frost mb-12 justify-center">
          <CirclLogo />
          CIRCL
        </Link>

        {sent ? (
          <div className="text-center">
            <div className="text-5xl mb-6">📬</div>
            <h1 className="text-2xl font-black text-frost mb-3">Check your inbox</h1>
            <p className="text-frost/50 leading-relaxed">
              We&apos;ve sent a magic link to <strong className="text-frost/80">{email}</strong>.
              Click it to sign in — no password needed.
            </p>
            <button
              onClick={() => { setSent(false); setEmail('') }}
              className="mt-8 text-amber text-sm hover:underline"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-black text-frost mb-2 text-center">Welcome back.</h1>
            <p className="text-frost/45 text-center mb-8">Enter your email and we&apos;ll send a magic link.</p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-frost placeholder-frost/25 focus:outline-none focus:border-amber/40 transition-colors"
              />

              {error && (
                <p className="text-red-400 text-sm text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber text-midnight font-bold py-4 rounded-2xl hover:bg-amber/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending...' : 'Send magic link'}
              </button>
            </form>

            <p className="text-center text-frost/30 text-sm mt-6">
              No account yet?{' '}
              <Link href="/waitlist" className="text-amber hover:underline">
                Join the waitlist
              </Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  )
}
