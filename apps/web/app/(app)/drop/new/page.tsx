'use client'

import { useState, useRef, Suspense } from 'react'
import { motion } from 'framer-motion'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'

type DropType = 'text' | 'photo' | 'voice'

function NewDropForm() {
  const [type, setType] = useState<DropType>('text')
  const [content, setContent] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const circleId = searchParams.get('circleId')
  const supabase = createClient()

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!circleId) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    let media_url: string | null = null

    if (file) {
      const ext = file.name.split('.').pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { error } = await supabase.storage.from('drops').upload(path, file)
      if (!error) {
        const { data } = supabase.storage.from('drops').getPublicUrl(path)
        media_url = data.publicUrl
      }
    }

    await supabase.from('daily_drops').insert({
      circle_id: circleId,
      user_id: user.id,
      type,
      content: content || null,
      media_url,
    })

    router.push(`/app/circle/${circleId}`)
  }

  const tabStyle = (t: DropType) =>
    `flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
      type === t
        ? 'bg-amber text-midnight'
        : 'text-frost/45 hover:text-frost/70'
    }`

  return (
    <div className="max-w-lg mx-auto px-5 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-black text-frost mb-2">Today&apos;s drop.</h1>
        <p className="text-frost/40 text-sm mb-8">
          What did you do today? 15 seconds of honesty.
        </p>

        <div className="flex bg-white/5 border border-white/8 rounded-2xl p-1 mb-6">
          <button className={tabStyle('text')} onClick={() => setType('text')}>✍️ Text</button>
          <button className={tabStyle('photo')} onClick={() => setType('photo')}>📸 Photo</button>
          <button className={tabStyle('voice')} onClick={() => setType('voice')}>🎙️ Voice</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {type === 'text' && (
            <div>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value.slice(0, 200))}
                placeholder="What happened today? Keep it real."
                rows={5}
                className="w-full bg-white/4 border border-white/10 rounded-2xl px-5 py-4 text-frost placeholder-frost/25 focus:outline-none focus:border-amber/40 transition-colors resize-none"
              />
              <p className="text-right text-frost/25 text-xs mt-1">{content.length}/200</p>
            </div>
          )}

          {type === 'photo' && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
              />
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Preview" className="w-full rounded-2xl max-h-72 object-cover" />
                  <button
                    type="button"
                    onClick={() => { setFile(null); setPreview(null) }}
                    className="absolute top-3 right-3 bg-midnight/80 text-frost/70 rounded-full w-8 h-8 flex items-center justify-center text-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/15 rounded-2xl py-16 flex flex-col items-center gap-3 text-frost/35 hover:border-amber/30 hover:text-frost/60 transition-all"
                >
                  <span className="text-4xl">📸</span>
                  <span className="text-sm font-medium">Tap to choose a photo</span>
                </button>
              )}
              {preview && (
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value.slice(0, 200))}
                  placeholder="Add a caption (optional)"
                  rows={2}
                  className="mt-4 w-full bg-white/4 border border-white/10 rounded-2xl px-5 py-3 text-frost placeholder-frost/25 focus:outline-none focus:border-amber/40 transition-colors resize-none text-sm"
                />
              )}
            </div>
          )}

          {type === 'voice' && (
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                onChange={handleFile}
                className="hidden"
              />
              {file ? (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center gap-4">
                  <span className="text-3xl">🎙️</span>
                  <div>
                    <p className="text-frost text-sm font-medium">{file.name}</p>
                    <p className="text-frost/35 text-xs">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="ml-auto text-frost/35 hover:text-frost/60 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/15 rounded-2xl py-16 flex flex-col items-center gap-3 text-frost/35 hover:border-amber/30 hover:text-frost/60 transition-all"
                >
                  <span className="text-4xl">🎙️</span>
                  <span className="text-sm font-medium">Upload a voice note</span>
                  <span className="text-xs opacity-60">MP3, M4A, or WAV</span>
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (type === 'text' && !content) || (type !== 'text' && !file)}
            className="w-full bg-amber text-midnight font-bold py-4 rounded-2xl hover:bg-amber/90 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
          >
            {loading ? 'Posting...' : 'Post your drop 📸'}
          </button>

          {circleId && (
            <button
              type="button"
              onClick={() => router.back()}
              className="w-full text-frost/35 text-sm py-2 hover:text-frost/60 transition-colors"
            >
              Cancel
            </button>
          )}
        </form>
      </motion.div>
    </div>
  )
}

export default function NewDropPage() {
  return (
    <Suspense>
      <NewDropForm />
    </Suspense>
  )
}
