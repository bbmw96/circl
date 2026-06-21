import { TouchableOpacity, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import * as Haptics from 'expo-haptics'

interface DailyDropButtonProps {
  onPress: () => void
}

/**
 * Prominent floating call-to-action shown at the top of the circles list
 * when the user hasn't yet dropped today in one or more circles.
 * Draws the eye immediately — it's the first thing they should notice.
 */
export function DailyDropButton({ onPress }: DailyDropButtonProps) {
  function handlePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onPress()
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.85}
      style={{ marginBottom: 20 }}
    >
      <LinearGradient
        colors={['#E8A838', '#C98820']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          borderRadius: 20,
          padding: 20,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {/* Icon */}
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: 'rgba(0,0,0,0.15)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 26 }}>✦</Text>
          </View>

          {/* Text */}
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: '#1A1A2E',
                fontWeight: '900',
                fontSize: 17,
                marginBottom: 2,
              }}
            >
              Drop today
            </Text>
            <Text
              style={{
                color: 'rgba(26,26,46,0.60)',
                fontSize: 13,
                lineHeight: 18,
              }}
            >
              Your circle is waiting. Share what you're working on.
            </Text>
          </View>

          {/* Arrow */}
          <Text style={{ color: 'rgba(26,26,46,0.50)', fontSize: 20 }}>›</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  )
}
