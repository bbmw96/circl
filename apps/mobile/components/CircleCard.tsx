import { View, Text, TouchableOpacity } from 'react-native'
import type { CircleWithMyMembership } from '@/lib/database.types'
import { StreakBadge } from './StreakBadge'

interface CircleCardProps {
  circle: CircleWithMyMembership
  onPress: () => void
}

/**
 * Renders a single circle in the user's circles list.
 * Shows emoji, name, member count, dropped-today status, and streak.
 */
export function CircleCard({ circle, onPress }: CircleCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={{
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: circle.has_dropped_today
          ? 'rgba(78,204,163,0.25)'
          : 'rgba(255,255,255,0.05)',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        {/* Emoji */}
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.08)',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 14,
          }}
        >
          <Text style={{ fontSize: 26 }}>{circle.emoji}</Text>
        </View>

        {/* Name + meta */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <Text
              style={{
                color: '#F8F7FF',
                fontWeight: '800',
                fontSize: 16,
                flex: 1,
              }}
              numberOfLines={1}
            >
              {circle.name}
            </Text>
            {circle.has_dropped_today && (
              <Text style={{ fontSize: 11, color: '#4ECCA3', fontWeight: '700' }}>✓ Dropped</Text>
            )}
          </View>

          <Text
            style={{ color: 'rgba(248,247,255,0.35)', fontSize: 12, marginBottom: 10 }}
          >
            {circle.topic} · {circle.member_count} member{circle.member_count !== 1 ? 's' : ''}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <StreakBadge count={circle.my_streak} size="sm" />

            {circle.my_longest_streak > 0 && (
              <Text style={{ color: 'rgba(248,247,255,0.22)', fontSize: 11 }}>
                Best: {circle.my_longest_streak} 🔥
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}
