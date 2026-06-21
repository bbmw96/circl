import { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { supabase } from '@/lib/supabase'
import { StreakBadge } from '@/components/StreakBadge'
import type { Profile } from '@/lib/database.types'

interface MemberRow {
  streak: number
  longest_streak: number
  last_drop_date: string | null
  profiles: Pick<Profile, 'id' | 'username' | 'display_name' | 'avatar_url'>
}

export default function CircleMembersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [members, setMembers] = useState<MemberRow[]>([])
  const [loading, setLoading] = useState(true)
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    supabase
      .from('circle_members')
      .select(`
        streak,
        longest_streak,
        last_drop_date,
        profiles:profiles!circle_members_user_id_fkey(id, username, display_name, avatar_url)
      `)
      .eq('circle_id', id)
      .order('streak', { ascending: false })
      .then(({ data }) => {
        if (data) setMembers(data as MemberRow[])
        setLoading(false)
      })
  }, [id])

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
      <View className="px-5 pt-2 pb-4 flex-row items-center gap-3">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-frost/50 text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-frost font-black text-lg flex-1">Members</Text>
        <Text className="text-frost/35 text-sm">{members.length} people</Text>
      </View>

      <FlatList
        data={members}
        keyExtractor={(item) => item.profiles.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}
        renderItem={({ item, index }) => {
          const droppedToday = item.last_drop_date === today
          return (
            <View className="flex-row items-center py-4 border-b border-white/5">
              {/* Rank */}
              <Text
                className="w-6 text-center mr-3 text-sm font-bold"
                style={{ color: index < 3 ? '#E8A838' : 'rgba(248,247,255,0.3)' }}
              >
                {index + 1}
              </Text>

              {/* Avatar */}
              <View className="relative mr-3">
                <Image
                  source={{ uri: item.profiles.avatar_url ?? undefined }}
                  style={{ width: 44, height: 44, borderRadius: 22 }}
                  contentFit="cover"
                  className="bg-white/10"
                />
                {/* Green dot if dropped today */}
                {droppedToday && (
                  <View
                    className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-mint border-2 border-midnight"
                  />
                )}
              </View>

              {/* Name */}
              <View className="flex-1">
                <Text className="text-frost font-semibold">{item.profiles.display_name}</Text>
                <Text className="text-frost/35 text-xs">@{item.profiles.username}</Text>
              </View>

              {/* Streak */}
              <StreakBadge count={item.streak} size="sm" />
            </View>
          )
        }}
      />
    </SafeAreaView>
  )
}
