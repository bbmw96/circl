import { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from '@/lib/supabase'
import type { CircleWithMyMembership, DropWithAuthor } from '@/lib/database.types'
import { DropCard } from '@/components/DropCard'
import { AIInsightCard } from '@/components/AIInsightCard'
import { StreakBadge } from '@/components/StreakBadge'

export default function CircleFeedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [circle, setCircle] = useState<CircleWithMyMembership | null>(null)
  const [drops, setDrops] = useState<DropWithAuthor[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const isMonday = new Date().getDay() === 1

  async function fetchFeed(isRefresh = false) {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const today = new Date().toISOString().split('T')[0]

    // Fetch circle + my membership in parallel
    const [circleRes, memberRes, dropsRes] = await Promise.all([
      supabase.from('circles').select('*').eq('id', id).single(),
      supabase
        .from('circle_members')
        .select('streak, longest_streak, last_drop_date')
        .eq('circle_id', id)
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('drops')
        .select(`*, author:profiles!drops_user_id_fkey(id, username, display_name, avatar_url)`)
        .eq('circle_id', id)
        .order('created_at', { ascending: false })
        .limit(50),
    ])

    if (circleRes.data && memberRes.data) {
      setCircle({
        ...circleRes.data,
        my_streak: memberRes.data.streak,
        my_longest_streak: memberRes.data.longest_streak,
        last_drop_date: memberRes.data.last_drop_date,
        has_dropped_today: memberRes.data.last_drop_date === today,
      })
    }

    if (dropsRes.data) {
      setDrops(dropsRes.data as DropWithAuthor[])
    }

    if (isRefresh) setRefreshing(false)
    else setLoading(false)
  }

  useEffect(() => {
    fetchFeed()
  }, [id])

  async function handleReact(dropId: string, emoji: string) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('reactions').upsert(
      { drop_id: dropId, user_id: user.id, emoji },
      { onConflict: 'drop_id,user_id' }
    )

    // Optimistic update
    setDrops((prev) =>
      prev.map((d) => {
        if (d.id !== dropId) return d
        const reactions = { ...d.reactions }
        // Toggle off if same emoji already selected by this user
        if (reactions[emoji]?.includes(user.id)) {
          reactions[emoji] = reactions[emoji].filter((uid) => uid !== user.id)
        } else {
          // Remove user from any other emoji, then add to this one
          Object.keys(reactions).forEach((e) => {
            reactions[e] = reactions[e].filter((uid: string) => uid !== user.id)
          })
          reactions[emoji] = [...(reactions[emoji] ?? []), user.id]
        }
        return { ...d, reactions }
      })
    )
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
      <View className="px-5 pt-2 pb-3 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-frost/50 text-base">← Back</Text>
        </TouchableOpacity>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text style={{ fontSize: 22 }}>{circle?.emoji}</Text>
            <Text className="text-frost font-black text-lg">{circle?.name}</Text>
          </View>
          <Text className="text-frost/35 text-xs">{circle?.member_count} members</Text>
        </View>
        <View className="flex-row items-center gap-3">
          {circle && <StreakBadge count={circle.my_streak} size="md" />}
          <TouchableOpacity onPress={() => router.push(`/(app)/circles/${id}/members`)}>
            <Text className="text-frost/40 text-sm">Members</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Feed */}
      <FlatList
        data={drops}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchFeed(true)}
            tintColor="#E8A838"
          />
        }
        ListHeaderComponent={
          isMonday ? (
            <AIInsightCard circleId={id} circleName={circle?.name ?? ''} />
          ) : null
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Text style={{ fontSize: 40 }}>📭</Text>
            <Text className="text-frost/40 mt-4 text-center">
              No drops yet. Be the first to share today.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <DropCard
            drop={item}
            onReact={(emoji) => handleReact(item.id, emoji)}
          />
        )}
      />
    </SafeAreaView>
  )
}
