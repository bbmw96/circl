import { useEffect } from 'react'
import { View } from 'react-native'
import { useRouter } from 'expo-router'
import { supabase } from '@/lib/supabase'

/**
 * Entry point — checks auth state and redirects accordingly.
 * Renders nothing; the splash screen stays visible until the redirect fires.
 */
export default function Index() {
  const router = useRouter()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/(app)/circles')
      } else {
        router.replace('/(auth)/login')
      }
    })
  }, [router])

  return <View className="flex-1 bg-midnight" />
}
