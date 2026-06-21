import { View, Text, TouchableOpacity } from 'react-native'
import { Image } from 'expo-image'
import type { DropWithAuthor } from '@/lib/database.types'
import { REACTIONS, type Reaction } from '@/lib/constants'
import * as Haptics from 'expo-haptics'

interface DropCardProps {
  drop: DropWithAuthor
  onReact: (emoji: Reaction) => void
}

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffH = Math.floor(diffMs / 3_600_000)
  if (diffH < 1) {
    const diffM = Math.floor(diffMs / 60_000)
    return diffM < 1 ? 'just now' : `${diffM}m ago`
  }
  if (diffH < 24) return `${diffH}h ago`
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/**
 * Renders a single daily drop in the circle feed.
 * Supports text, photo, and voice note types.
 * Emoji reactions bar at the bottom.
 */
export function DropCard({ drop, onReact }: DropCardProps) {
  const totalReactions = Object.values(drop.reactions ?? {}).reduce(
    (acc, users) => acc + (Array.isArray(users) ? users.length : 0),
    0
  )

  function handleReact(emoji: Reaction) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onReact(emoji)
  }

  return (
    <View
      style={{
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
      }}
    >
      {/* Author row */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <Image
          source={{ uri: drop.author?.avatar_url ?? undefined }}
          style={{ width: 40, height: 40, borderRadius: 20, marginRight: 10 }}
          contentFit="cover"
          className="bg-white/10"
        />
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#F8F7FF', fontWeight: '700', fontSize: 14 }}>
            {drop.author?.display_name ?? 'Unknown'}
          </Text>
          <Text style={{ color: 'rgba(248,247,255,0.35)', fontSize: 12 }}>
            @{drop.author?.username} · {formatTime(drop.created_at)}
          </Text>
        </View>
        {/* Drop type badge */}
        <Text style={{ fontSize: 16 }}>
          {drop.type === 'text' ? '✍️' : drop.type === 'photo' ? '📷' : '🎙️'}
        </Text>
      </View>

      {/* Content */}
      {drop.type === 'text' && drop.text_content ? (
        <Text
          style={{
            color: 'rgba(248,247,255,0.85)',
            fontSize: 15,
            lineHeight: 22,
            marginBottom: 14,
          }}
        >
          {drop.text_content}
        </Text>
      ) : null}

      {drop.type === 'photo' && drop.media_url ? (
        <View style={{ marginBottom: 14 }}>
          <Image
            source={{ uri: drop.media_url }}
            style={{ width: '100%', height: 220, borderRadius: 12 }}
            contentFit="cover"
          />
          {drop.text_content ? (
            <Text
              style={{
                color: 'rgba(248,247,255,0.6)',
                fontSize: 13,
                marginTop: 8,
                lineHeight: 18,
              }}
            >
              {drop.text_content}
            </Text>
          ) : null}
        </View>
      ) : null}

      {drop.type === 'voice' && drop.media_url ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderRadius: 12,
            padding: 12,
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 20 }}>🎙️</Text>
          <Text style={{ color: 'rgba(248,247,255,0.6)', fontSize: 13 }}>
            Voice note
            {drop.duration_seconds
              ? ` · ${Math.floor(drop.duration_seconds / 60)}:${String(drop.duration_seconds % 60).padStart(2, '0')}`
              : ''}
          </Text>
        </View>
      ) : null}

      {/* Reactions bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: 'rgba(248,247,255,0.06)',
        }}
      >
        {REACTIONS.map((emoji) => {
          const users: string[] = drop.reactions?.[emoji] ?? []
          const count = users.length
          const active = count > 0

          return (
            <TouchableOpacity
              key={emoji}
              onPress={() => handleReact(emoji as Reaction)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 3,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: active ? 'rgba(232,168,56,0.12)' : 'rgba(255,255,255,0.05)',
              }}
            >
              <Text style={{ fontSize: 15 }}>{emoji}</Text>
              {count > 0 ? (
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: active ? '#E8A838' : 'rgba(248,247,255,0.30)',
                  }}
                >
                  {count}
                </Text>
              ) : null}
            </TouchableOpacity>
          )
        })}

        {totalReactions > 0 && (
          <Text
            style={{
              marginLeft: 'auto',
              fontSize: 11,
              color: 'rgba(248,247,255,0.25)',
            }}
          >
            {totalReactions} reaction{totalReactions !== 1 ? 's' : ''}
          </Text>
        )}
      </View>
    </View>
  )
}
