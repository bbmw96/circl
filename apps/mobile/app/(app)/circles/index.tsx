import { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import type { CircleWithMyMembership } from '@/lib/database.types'
import { CircleCard } from '@/components/CircleCard'
import { DailyDropButton } from '@/components/DailyDropButton'

export default function CirclesScreen() {
  const [circles, setCircles] = useState<CircleWithMyMembership[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showDropPrompt, setShowDropPrompt] = useState(false)
  const router = useRouter()

  const hasDroppedToday = circles.length > 0 && circles.every((c) => c.has_dropped_today)

  async function fetchCircles(isRefresh = false) {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const today = new Date().toISOString().split('T')[0]

    const { data, error } = await supabase
      .from('circle_members')
      .select(`
        streak,
        longest_streak,
        last_drop_date,
        circles (
          id,
          name,
          description,
          topic,
          emoji,
          member_count,
          is_private
        )
      `)
      .eq('user_id', user.id)

    if (!error && data) {
      const mapped: CircleWithMyMembership[] = (data as any[]).map((row) => ({
        ...row.circles,
        my_streak: row.streak,
        my_longest_streak: row.longest_streak,
        last_drop_date: row.last_drop_date,
        has_dropped_today: row.last_drop_date === today,
      }))
      setCircles(mapped)

      // Show full-screen prompt if the user hasn't dropped in ANY circle today
      const anyNotDropped = mapped.some((c) => !c.has_dropped_today)
      setShowDropPrompt(anyNotDropped)
    }

    if (isRefresh) setRefreshing(false)
    else setLoading(false)
  }

  useEffect(() => {
    fetchCircles()
  }, [])

  function handleDropNow() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setShowDropPrompt(false)
    router.push('/(app)/drop/new')
  }

  if (loading) {
    return (
      <View className="flex-1 bg-midnight items-center justify-center">
        <ActivityIndicator color="#E8A838" />
      </View>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-midnight" edges={['top']}>
      {/* Header */}
      <View className="px-5 pt-2 pb-4 flex-row items-center justify-between">
        <Text className="text-frost text-2xl font-black tracking-tight">CIRCL</Text>
        <TouchableOpacity onPress={() => router.push('/(app)/discover')}>
          <Text className="text-amber text-sm font-semibold">+ Join circle</Text>
        </TouchableOpacity>
      </View>

      {/* Daily drop prompt — full-screen modal shown at session start */}
      <Modal
        visible={showDropPrompt}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-midnight items-center justify-center px-8">
          <Text style={{ fontSize: 64 }}>✦</Text>
          <Text className="text-frost text-3xl font-black mt-6 mb-3 text-center">
            Have you dropped today?
          </Text>
          <Text className="text-frost/45 text-center leading-relaxed mb-10">
            Your circle is waiting. Keep your streak alive — share what you're working on.
          </Text>
          <TouchableOpacity
            onPress={handleDropNow}
            className="w-full bg-amber rounded-2xl py-5 items-center mb-4"
          >
            <Text className="text-midnight font-black text-lg">Drop now ✦</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowDropPrompt(false)}>
            <Text className="text-frost/30 text-sm">I'll drop later</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Circles list */}
      {circles.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text style={{ fontSize: 48 }}>⭕</Text>
          <Text className="text-frost text-xl font-bold mt-4 mb-2 text-center">You're not in any circles yet.</Text>
          <Text className="text-frost/40 text-center leading-relaxed mb-8">
            Discover circles to join, or invite your people to create one together.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(app)/discover')}
            className="bg-amber rounded-2xl px-8 py-4"
          >
            <Text className="text-midnight font-bold">Discover circles</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={circles}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchCircles(true)}
              tintColor="#E8A838"
            />
          }
          renderItem={({ item }) => (
            <CircleCard
              circle={item}
              onPress={() => router.push(`/(app)/circles/${item.id}`)}
            />
          )}
          ListHeaderComponent={
            !hasDroppedToday ? (
              <DailyDropButton onPress={handleDropNow} />
            ) : null
          }
        />
      )}
    </SafeAreaView>
  )
}
