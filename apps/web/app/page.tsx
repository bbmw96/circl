'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState } from 'react'
import Link from 'next/link'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
}

function CirclLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-label="CIRCL logo">
      <circle cx="13" cy="13" r="11" fill="#E8A838" opacity="0.9" />
      <circle cx="23" cy="13" r="11" fill="#1A6B8A" opacity="0.85" style={{ mixBlendMode: 'screen' }} />
      <circle cx="18" cy="22" r="11" fill="#4ECCA3" opacity="0.8" style={{ mixBlendMode: 'screen' }} />
    </svg>
  )
}

function Nav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-md border-b border-white/5">
      <Link href="/" className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-frost">
        <CirclLogo />
        CIRCL
      </Link>
      <div className="hidden md:flex items-center gap-8 text-sm text-frost/50 font-medium">
        <Link href="#how" className="hover:text-frost/80 transition-colors">How it works</Link>
        <Link href="#pricing" className="hover:text-frost/80 transition-colors">Pricing</Link>
        <Link href="/login" className="hover:text-frost/80 transition-colors">Sign in</Link>
      </div>
      <Link
        href="/waitlist"
        className="bg-amber text-midnight text-sm font-bold px-5 py-2.5 rounded-full hover:bg-amber/90 transition-colors"
      >
        Start your circle
      </Link>
    </nav>
  )
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref })
  const y = useTransform(scrollYProgress, [0, 1], [0, 60])

  return (
    <section ref={ref} className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-24 pb-16 overflow-hidden">
      {/* Ambient circles */}
      <motion.div style={{ y }} className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-amber/10 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full bg-mint/8 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-56 h-56 rounded-full bg-blue-500/8 blur-3xl" />
      </motion.div>

      {/* Animated logo mark */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-24 h-24 mb-10"
        aria-hidden="true"
      >
        <motion.div
          animate={{ x: [-2, 2, -2], y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          className="absolute top-0 left-0 w-16 h-16 rounded-full bg-amber opacity-90"
        />
        <motion.div
          animate={{ x: [2, -2, 2], y: [0, -2, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 0.5 }}
          className="absolute top-0 right-0 w-16 h-16 rounded-full bg-teal-600 opacity-80"
          style={{ mixBlendMode: 'screen' }}
        />
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-0 left-4 w-16 h-16 rounded-full bg-mint opacity-80"
          style={{ mixBlendMode: 'screen' }}
        />
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-4xl"
      >
        <motion.p
          variants={fadeUp}
          className="text-amber text-sm font-semibold tracking-widest uppercase mb-6"
        >
          Social · Accountability · AI-Powered
        </motion.p>

        <motion.h1
          variants={fadeUp}
          custom={1}
          className="text-5xl md:text-7xl font-black tracking-tight text-frost leading-[1.05] mb-6"
        >
          Your circle<br />
          <span className="text-amber">keeps you honest.</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          custom={2}
          className="text-lg md:text-xl text-frost/55 max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Small private circles of 3–8 people. A 15-second daily drop.
          An AI coach that watches your whole circle, not just you.
          95% of people achieve their goals this way. Now there&apos;s an app for it.
        </motion.p>

        <motion.div
          variants={fadeUp}
          custom={3}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Link
            href="/waitlist"
            className="bg-amber text-midnight font-bold text-base px-8 py-4 rounded-full hover:bg-amber/90 transition-all hover:scale-105 active:scale-95"
          >
            Start your circle — it&apos;s free
          </Link>
          <Link
            href="#how"
            className="border border-white/10 text-frost/70 font-medium text-base px-8 py-4 rounded-full hover:border-white/25 hover:text-frost/90 transition-all"
          >
            See how it works
          </Link>
        </motion.div>

        <motion.p variants={fadeUp} custom={4} className="mt-5 text-frost/30 text-sm">
          No credit card required · Free forever for 1 circle
        </motion.p>
      </motion.div>
    </section>
  )
}

function StatBar() {
  const stats = [
    { value: '95%', label: 'goal completion with peer check-ins*' },
    { value: '3–8', label: 'people per circle (science-backed size)' },
    { value: '15s', label: 'daily drop — all it takes' },
  ]

  return (
    <section className="border-y border-white/6 py-10 px-6">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className="text-center"
          >
            <div className="text-4xl font-black text-amber mb-2">{s.value}</div>
            <div className="text-frost/45 text-sm">{s.label}</div>
          </motion.div>
        ))}
      </div>
      <p className="text-center text-frost/20 text-xs mt-6">
        *American Society of Training and Development — peer accountability with structured check-ins
      </p>
    </section>
  )
}

function Features() {
  const features = [
    {
      icon: '⭕',
      title: 'Your Circle',
      body: 'Form a circle with 3–8 people you already trust. A running group. A study cohort. A creative crew. Private by design — no public feeds, no follower counts, no performance.',
      colour: 'border-amber/20 bg-amber/5',
    },
    {
      icon: '📸',
      title: 'The Daily Drop',
      body: 'Every day, post a 15-second check-in. A photo of your progress. A voice note. A one-liner. Unfiltered. Your circle sees it. You see theirs. Done.',
      colour: 'border-mint/20 bg-mint/5',
    },
    {
      icon: '🧠',
      title: 'AI Circle Coach',
      body: 'CIRCL\'s AI doesn\'t coach individuals — it reads your whole circle\'s energy. It spots patterns: who posts at night, who goes quiet mid-week, what the group needs. Then it tells you, together.',
      colour: 'border-blue-400/20 bg-blue-400/5',
    },
    {
      icon: '🔥',
      title: 'Shared Streaks',
      body: 'Your streak is the circle\'s streak. When one person misses, the whole circle feels it — gently. That social weight is exactly the accountability that makes goals happen.',
      colour: 'border-rose-400/20 bg-rose-400/5',
    },
    {
      icon: '☀️',
      title: 'Rest Days Built In',
      body: 'Each circle gets 2 rest days per month, no questions asked. Miss a day without breaking your streak. Because the goal is progress, not perfection — and guilt is the enemy of habits.',
      colour: 'border-yellow-400/20 bg-yellow-400/5',
    },
    {
      icon: '🖥️',
      title: 'Focus Mode (Desktop)',
      body: 'The Windows app adds a Focus Mode sidebar: your circle\'s live presence, silent co-working sessions, and a 25-minute Pomodoro with your people watching. Accountability at work, too.',
      colour: 'border-purple-400/20 bg-purple-400/5',
    },
  ]

  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black text-frost tracking-tight mb-4">
            Everything your circle needs.
            <br /><span className="text-frost/40">Nothing it doesn&apos;t.</span>
          </h2>
          <p className="text-frost/45 text-lg max-w-xl mx-auto">
            CIRCL is designed with one obsession: make showing up every day feel good, not heavy.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`border rounded-2xl p-6 ${f.colour} hover:scale-[1.02] transition-transform cursor-default`}
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-frost text-lg mb-2">{f.title}</h3>
              <p className="text-frost/50 text-sm leading-relaxed">{f.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  const steps = [
    {
      num: '01',
      title: 'Create or join a circle',
      body: 'Start alone and invite friends within 7 days, or join an existing circle. Set your shared goal. Choose your daily drop time.',
    },
    {
      num: '02',
      title: 'Drop in every day',
      body: 'At your chosen time, you get a notification. 15 seconds. What did you do today? Photo, voice, or text. Post it.',
    },
    {
      num: '03',
      title: 'Grow together',
      body: 'Watch your circle\'s daily drops. React. Cheer. Your AI coach sends a weekly insight about the whole circle\'s patterns. The streak grows.',
    },
  ]

  return (
    <section id="how" className="py-24 px-6 border-t border-white/6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black text-frost tracking-tight mb-4">
            Simple by design.
          </h2>
          <p className="text-frost/45 text-lg">
            Three steps. Daily. That&apos;s it.
          </p>
        </motion.div>

        <div className="space-y-6">
          {steps.map((s, i) => (
            <motion.div
              key={s.num}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="flex gap-6 bg-white/3 border border-white/6 rounded-2xl p-6 hover:border-white/12 transition-colors"
            >
              <div className="text-5xl font-black text-amber/20 shrink-0 leading-none">{s.num}</div>
              <div>
                <h3 className="font-bold text-frost text-lg mb-2">{s.title}</h3>
                <p className="text-frost/50 leading-relaxed">{s.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  const [billing, setBilling] = useState<'monthly' | 'circle'>('monthly')

  const tiers = [
    {
      name: 'Free',
      price: '£0',
      period: 'forever',
      description: 'One circle, everything you need to start.',
      features: ['1 circle (up to 8 people)', 'Daily drops (photo, voice, text)', 'Shared streaks', 'Basic AI weekly insight', '2 rest days per month'],
      cta: 'Start free',
      href: '/waitlist',
      highlight: false,
    },
    {
      name: 'Pro',
      price: billing === 'monthly' ? '£6.99' : '£3.99',
      period: billing === 'monthly' ? 'per month' : 'per person/month',
      description: billing === 'circle' ? 'When your whole circle pays together.' : 'For people serious about their goals.',
      features: ['Unlimited circles', 'Advanced AI coaching', 'Pattern analytics', 'Custom daily rituals', 'Priority support', 'Early access to new features'],
      cta: 'Join Pro',
      href: '/waitlist?plan=pro',
      highlight: true,
    },
    {
      name: 'Teams',
      price: '£15',
      period: 'per person/month',
      description: 'For companies investing in their people.',
      features: ['Unlimited circles', 'HR dashboard integration', 'Team performance analytics', 'Custom branding', 'SSO + SCIM', 'Dedicated success manager'],
      cta: 'Talk to us',
      href: 'mailto:teams@circl.app',
      highlight: false,
    },
  ]

  return (
    <section id="pricing" className="py-24 px-6 border-t border-white/6">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-black text-frost tracking-tight mb-4">
            Simple pricing.
          </h2>
          <p className="text-frost/45 text-lg mb-8">
            Start free. Upgrade when your circle is ready.
          </p>

          <div className="inline-flex bg-white/5 rounded-full p-1 border border-white/8">
            {(['monthly', 'circle'] as const).map(b => (
              <button
                key={b}
                onClick={() => setBilling(b)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                  billing === b ? 'bg-amber text-midnight' : 'text-frost/50 hover:text-frost/80'
                }`}
              >
                {b === 'monthly' ? 'Monthly' : 'Circle discount'}
              </button>
            ))}
          </div>
          {billing === 'circle' && (
            <p className="text-mint text-sm mt-3">
              Save 43% when your whole circle pays together — viral by design.
            </p>
          )}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-6 flex flex-col ${
                t.highlight
                  ? 'bg-amber/8 border-2 border-amber/40 relative'
                  : 'bg-white/3 border border-white/8'
              }`}
            >
              {t.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber text-midnight text-xs font-bold px-4 py-1 rounded-full">
                  Most popular
                </div>
              )}
              <div className="mb-6">
                <div className="text-frost/60 text-sm font-semibold mb-2">{t.name}</div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black text-frost">{t.price}</span>
                  <span className="text-frost/40 text-sm">/{t.period}</span>
                </div>
                <p className="text-frost/40 text-sm">{t.description}</p>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {t.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-frost/65">
                    <span className="text-mint mt-0.5 shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={t.href}
                className={`block text-center font-bold py-3 rounded-full text-sm transition-all ${
                  t.highlight
                    ? 'bg-amber text-midnight hover:bg-amber/90'
                    : 'border border-white/15 text-frost/70 hover:border-white/30 hover:text-frost'
                }`}
              >
                {t.cta}
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function WaitlistCTA() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
  }

  return (
    <section className="py-24 px-6 border-t border-white/6">
      <div className="max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="text-5xl mb-6">⭕</div>
          <h2 className="text-4xl md:text-5xl font-black text-frost tracking-tight mb-4">
            Ready to start your circle?
          </h2>
          <p className="text-frost/45 text-lg mb-10">
            Join the waitlist. Be first in when we open the doors.
            We&apos;re onboarding circles one at a time.
          </p>

          {submitted ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-mint/10 border border-mint/30 rounded-2xl p-8"
            >
              <div className="text-3xl mb-3">🎉</div>
              <p className="text-mint font-semibold text-lg">You&apos;re on the list.</p>
              <p className="text-frost/50 text-sm mt-2">
                We&apos;ll email you at <strong className="text-frost/70">{email}</strong> when your circle can start.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-4 text-frost placeholder-frost/30 focus:outline-none focus:border-amber/50 transition-colors"
              />
              <button
                type="submit"
                className="bg-amber text-midnight font-bold px-6 py-4 rounded-full hover:bg-amber/90 transition-all hover:scale-105 active:scale-95 whitespace-nowrap"
              >
                Join waitlist
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/6 py-12 px-6">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2 font-extrabold text-lg text-frost">
          <CirclLogo />
          CIRCL
        </div>
        <div className="flex gap-6 text-frost/35 text-sm">
          <Link href="/privacy" className="hover:text-frost/60 transition-colors">Privacy</Link>
          <Link href="/terms" className="hover:text-frost/60 transition-colors">Terms</Link>
          <a href="mailto:hello@circl.app" className="hover:text-frost/60 transition-colors">Contact</a>
          <a href="https://instagram.com/circl.app" className="hover:text-frost/60 transition-colors">Instagram</a>
          <a href="https://tiktok.com/@circl" className="hover:text-frost/60 transition-colors">TikTok</a>
        </div>
        <p className="text-frost/25 text-xs">© 2026 CIRCL Inc. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <main className="bg-midnight text-frost min-h-screen">
      <Nav />
      <Hero />
      <StatBar />
      <Features />
      <HowItWorks />
      <Pricing />
      <WaitlistCTA />
      <Footer />
    </main>
  )
}
