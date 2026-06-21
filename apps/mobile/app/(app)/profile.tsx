import { useEffect, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import type { Profile } from '@/lib/database.types'
import { StreakBadge } from '@/components/StreakBadge'

interface Stats {
  totalDrops: number
  totalCircles: number
  longestStreak: number
  currentStreak: number
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [profileRes, memberRes, dropsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase
          .from('circle_members')
          .select('streak, longest_streak, circle_id')
          .eq('user_id', user.id),
        supabase
          .from('drops')
          .select('id', { count: 'exact' })
          .eq('user_id', user.id),
      ])

      if (profileRes.data) {
        setProfile(profileRes.data)
        setDisplayName(profileRes.data.display_name)
        setBio(profileRes.data.bio ?? '')
      }

      if (memberRes.data) {
        const maxStreak = Math.max(...memberRes.data.map((m) => m.longest_streak), 0)
        const currentStreak = Math.max(...memberRes.data.map((m) => m.streak), 0)
        setStats({
          totalDrops: dropsRes.count ?? 0,
          totalCircles: memberRes.data.length,
          longestStreak: maxStreak,
          currentStreak,
        })
      }

      setLoading(false)
    })()
  }, [])

  async function handleSave() {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('profiles')
      .update({ display_name: displayName.trim(), bio: bio.trim() || null })
      .eq('id', user.id)

    setSaving(false)
    if (!error) {
      setProfile((p) => p ? { ...p, display_name: displayName, bio: bio || null } : p)
      setEditing(false)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
  }

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut()
          router.replace('/(auth)/login')
        },
      },
    ])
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
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Header */}
        <View className="px-5 pt-2 pb-6 flex-row items-center justify-between">
          <Text className="text-frost text-2xl font-black">Profile</Text>
          <TouchableOpacity onPress={() => setEditing((e) => !e)}>
            <Text className="text-amber text-sm font-semibold">
              {editing ? 'Cancel' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Avatar + name */}
        <View className="items-center px-5 mb-8">
          <Image
            source={{ uri: profile?.avatar_url ?? undefined }}
            style={{ width: 88, height: 88, borderRadius: 44 }}
            contentFit="cover"
            className="bg-white/10 mb-4"
          />
          {editing ? (
            <>
              <TextInput
                className="bg-white/5 rounded-2xl px-4 py-3 text-frost text-center text-lg font-bold w-full mb-2"
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Display name"
                placeholderTextColor="rgba(248,247,255,0.25)"
              />
              <TextInput
                className="bg-white/5 rounded-2xl px-4 py-3 text-frost text-sm w-full"
                style={{ textAlignVertical: 'top' }}
                value={bio}
                onChangeText={setBio}
                placeholder="A short bio..."
                placeholderTextColor="rgba(248,247,255,0.25)"
                multiline
                numberOfLines={3}
              />
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                className="mt-4 bg-amber rounded-2xl px-8 py-3"
              >
                {saving ? (
                  <ActivityIndicator color="#1A1A2E" size="small" />
                ) : (
                  <Text className="text-midnight font-bold">Save changes</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text className="text-frost text-xl font-black mb-1">{profile?.display_name}</Text>
              <Text className="text-frost/40 text-sm mb-2">@{profile?.username}</Text>
              {profile?.bio ? (
                <Text className="text-frost/55 text-sm text-center leading-relaxed">{profile.bio}</Text>
              ) : null}
            </>
          )}
        </View>

        {/* Stats row */}
        {stats && (
          <View className="mx-5 bg-white/5 rounded-2xl p-5 flex-row justify-between mb-6">
            <StatCell label="Drops" value={stats.totalDrops} />
            <StatCell label="Circles" value={stats.totalCircles} />
            <StatCell label="Best streak" value={stats.longestStreak} emoji="🔥" />
            <StatCell label="Current" value={stats.currentStreak} emoji="⚡" />
          </View>
        )}

        {/* Settings */}
        <View className="mx-5">
          <Text className="text-frost/40 text-xs font-semibold uppercase tracking-widest mb-3">Settings</Text>
          <SettingsRow label="Notifications" />
          <SettingsRow label="Privacy" />
          <SettingsRow label="About CIRCL" />
          <SettingsRow label="Help & feedback" />
        </View>

        {/* Sign out */}
        <View className="mx-5 mt-8">
          <TouchableOpacity
            onPress={handleSignOut}
            className="py-4 items-center rounded-2xl"
            style={{ borderWidth: 1, borderColor: 'rgba(248,247,255,0.1)' }}
          >
            <Text className="text-frost/40 font-medium">Sign out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function StatCell({
  label,
  value,
  emoji,
}: {
  label: string
  value: number
  emoji?: string
}) {
  return (
    <View className="items-center">
      <View className="flex-row items-center gap-1">
        {emoji ? <Text style={{ fontSize: 14 }}>{emoji}</Text> : null}
        <Text className="text-frost font-black text-xl">{value}</Text>
      </View>
      <Text className="text-frost/35 text-xs mt-0.5">{label}</Text>
    </View>
  )
}

function SettingsRow({ label }: { label: string }) {
  return (
    <TouchableOpacity className="py-4 flex-row items-center justify-between border-b border-white/5">
      <Text className="text-frost/70 text-base">{label}</Text>
      <Text className="text-frost/25">›</Text>
    </TouchableOpacity>
  )
}
