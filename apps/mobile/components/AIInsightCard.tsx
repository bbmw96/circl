import { useEffect, useState } from 'react'
import { View, Text, ActivityIndicator } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '@/lib/supabase'

interface AIInsightCardProps {
  circleId: string
  circleName: string
}

/**
 * Weekly AI coaching card — appears at the top of the circle feed on Mondays.
 * Fetches an AI-generated insight from the Supabase edge function `ai-insight`.
 * Falls back gracefully if the function isn't available.
 */
export function AIInsightCard({ circleId, circleName }: AIInsightCardProps) {
  const [insight, setInsight] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      const { data, error } = await supabase.functions.invoke('ai-insight', {
        body: { circle_id: circleId },
      })

      if (!error && data?.insight) {
        setInsight(data.insight)
      } else {
        // Placeholder if edge function isn't deployed yet
        setInsight(
          `Your circle has been consistent this week. Keep the momentum going — accountability compounds over time.`
        )
      }
      setLoading(false)
    })()
  }, [circleId])

  return (
    <LinearGradient
      colors={['rgba(232,168,56,0.18)', 'rgba(78,204,163,0.10)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: 20,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(232,168,56,0.25)',
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 18 }}>✨</Text>
        <View>
          <Text
            style={{
              color: '#E8A838',
              fontWeight: '800',
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            Weekly insight
          </Text>
          <Text style={{ color: 'rgba(248,247,255,0.35)', fontSize: 11 }}>
            AI coaching for {circleName}
          </Text>
        </View>
      </View>

      {/* Body */}
      {loading ? (
        <ActivityIndicator color="#E8A838" size="small" />
      ) : (
        <Text
          style={{
            color: 'rgba(248,247,255,0.80)',
            fontSize: 14,
            lineHeight: 21,
          }}
        >
          {insight}
        </Text>
      )}
    </LinearGradient>
  )
}
