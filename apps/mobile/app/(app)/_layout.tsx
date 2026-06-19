import { useEffect, useState } from 'react'
import { Tabs, useRouter } from 'expo-router'
import { View, Text } from 'react-native'
import { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { COLOURS } from '@/lib/constants'

function TabIcon({
  icon,
  label,
  focused,
}: {
  icon: string
  label: string
  focused: boolean
}) {
  return (
    <View className="items-center gap-0.5 pt-1">
      <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.4 }}>{icon}</Text>
      <Text
        className="text-xs"
        style={{
          color: focused ? COLOURS.amber : COLOURS.frost,
          opacity: focused ? 1 : 0.35,
          fontWeight: focused ? '700' : '400',
        }}
      >
        {label}
      </Text>
    </View>
  )
}

export default function AppLayout() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
      if (!session) router.replace('/(auth)/login')
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (!session) router.replace('/(auth)/login')
    })

    return () => subscription.unsubscribe()
  }, [router])

  if (loading) return <View className="flex-1 bg-midnight" />

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1A2E',
          borderTopColor: 'rgba(248,247,255,0.07)',
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="circles"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="⭕" label="Circles" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="drop"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="✦" label="Drop" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="🔍" label="Discover" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon icon="👤" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tabs>
  )
}
