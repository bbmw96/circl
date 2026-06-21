import { View, Text } from 'react-native'

interface StreakBadgeProps {
  count: number
  size?: 'sm' | 'md' | 'lg'
}

/**
 * Displays a streak count with a fire emoji.
 * Goes amber for active streaks, muted grey for zero.
 */
export function StreakBadge({ count, size = 'md' }: StreakBadgeProps) {
  const active = count > 0

  const config = {
    sm: { iconSize: 14, textSize: 12, px: 8, py: 3, gap: 2 },
    md: { iconSize: 16, textSize: 13, px: 10, py: 4, gap: 3 },
    lg: { iconSize: 20, textSize: 16, px: 12, py: 5, gap: 4 },
  }[size]

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: config.gap,
        backgroundColor: active ? 'rgba(232,168,56,0.15)' : 'rgba(248,247,255,0.06)',
        paddingHorizontal: config.px,
        paddingVertical: config.py,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? 'rgba(232,168,56,0.35)' : 'rgba(248,247,255,0.08)',
      }}
    >
      <Text style={{ fontSize: config.iconSize }}>{active ? '🔥' : '○'}</Text>
      <Text
        style={{
          fontSize: config.textSize,
          fontWeight: '700',
          color: active ? '#E8A838' : 'rgba(248,247,255,0.30)',
        }}
      >
        {count}
      </Text>
    </View>
  )
}
