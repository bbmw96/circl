import { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import type { Circle } from '@/lib/database.types'

const TOPICS = ['Fitness', 'Writing', 'Study', 'Business', 'Creativity', 'Mindfulness', 'Career', 'Health']

export default function DiscoverScreen() {
  const [circles, setCircles] = useState<Circle[]>([])
  const [query, setQuery] = useState('')
  const [activeTopic, setActiveTopic] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set())
  const [joiningId, setJoiningId] = useState<string | null>(null)

  async function fetchCircles() {
    setLoading(true)
    let req = supabase.from('circles').select('*').eq('is_private', false)

    if (activeTopic) req = req.eq('topic', activeTopic)
    if (query.trim()) req = req.ilike('name', `%${query.trim()}%`)

    const { data } = await req.order('member_count', { ascending: false }).limit(30)
    if (data) setCircles(data)
    setLoading(false)
  }

  async function loadJoined() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('circle_members')
      .select('circle_id')
      .eq('user_id', user.id)
    if (data) setJoinedIds(new Set(data.map((r) => r.circle_id)))
  }

  useEffect(() => {
    loadJoined()
  }, [])

  useEffect(() => {
    fetchCircles()
  }, [activeTopic, query])

  async function handleJoin(circle: Circle) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setJoiningId(circle.id)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    const { error } = await supabase.from('circle_members').insert({
      circle_id: circle.id,
      user_id: user.id,
      streak: 0,
      longest_streak: 0,
      last_drop_date: null,
    })

    setJoiningId(null)

    if (error) {
      Alert.alert('Could not join', error.message)
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      setJoinedIds((prev) => new Set([...prev, circle.id]))
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-midnight" edges={['top']}>
      {/* Header */}
      <View className="px-5 pt-2 pb-4">
        <Text className="text-frost text-2xl font-black mb-4">Discover</Text>

        {/* Search */}
        <TextInput
          className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-frost text-sm"
          placeholder="Search circles..."
          placeholderTextColor="rgba(248,247,255,0.25)"
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
        />
      </View>

      {/* Topic chips */}
      <View className="mb-2">
        <FlatList
          horizontal
          data={TOPICS}
          keyExtractor={(t) => t}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => {
            const active = activeTopic === item
            return (
              <TouchableOpacity
                onPress={() => setActiveTopic(active ? null : item)}
                className="px-4 py-2 rounded-full"
                style={{
                  backgroundColor: active ? '#E8A838' : 'rgba(255,255,255,0.07)',
                }}
              >
                <Text
                  className="text-sm font-semibold"
                  style={{ color: active ? '#1A1A2E' : 'rgba(248,247,255,0.6)' }}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )
          }}
        />
      </View>

      {/* Results */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#E8A838" />
        </View>
      ) : (
        <FlatList
          data={circles}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 80 }}
          ListEmptyComponent={
            <View className="items-center py-20">
              <Text style={{ fontSize: 36 }}>🔍</Text>
              <Text className="text-frost/40 mt-4 text-center">No circles found. Try a different search.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const joined = joinedIds.has(item.id)
            const joining = joiningId === item.id
            return (
              <View className="bg-white/5 rounded-2xl p-4 mb-3">
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1 flex-row items-center gap-3">
                    <Text style={{ fontSize: 28 }}>{item.emoji}</Text>
                    <View className="flex-1">
                      <Text className="text-frost font-bold text-base">{item.name}</Text>
                      <Text className="text-frost/35 text-xs">{item.topic} · {item.member_count} members</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => !joined && handleJoin(item)}
                    disabled={joined || joining}
                    className="px-4 py-2 rounded-full"
                    style={{
                      backgroundColor: joined ? 'rgba(78,204,163,0.15)' : '#E8A838',
                      opacity: joining ? 0.6 : 1,
                    }}
                  >
                    {joining ? (
                      <ActivityIndicator color="#1A1A2E" size="small" />
                    ) : (
                      <Text
                        className="text-xs font-bold"
                        style={{ color: joined ? '#4ECCA3' : '#1A1A2E' }}
                      >
                        {joined ? 'Joined ✓' : 'Join'}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
                {item.description ? (
                  <Text className="text-frost/45 text-sm leading-relaxed">{item.description}</Text>
                ) : null}
              </View>
            )
          }}
        />
      )}
    </SafeAreaView>
  )
}
