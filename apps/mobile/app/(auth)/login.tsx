import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native'
import { useRouter } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import { CirclLogo } from '@/components/CirclLogo'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSendLink() {
    if (!email.trim()) return
    setLoading(true)
    setError('')
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        // OTP code flow — user is taken to verify.tsx
        shouldCreateUser: true,
      },
    })

    setLoading(false)

    if (authError) {
      setError(authError.message)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } else {
      setSent(true)
      router.push({ pathname: '/(auth)/verify', params: { email: email.trim().toLowerCase() } })
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-midnight"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 justify-center px-6">
          {/* Logo */}
          <View className="items-center mb-14">
            <CirclLogo size={56} />
            <Text className="text-frost font-black text-2xl mt-4 tracking-tight">CIRCL</Text>
            <Text className="text-frost/40 text-sm mt-1">The daily check-in for the people who matter.</Text>
          </View>

          {/* Heading */}
          <Text className="text-frost text-3xl font-black mb-2">Welcome back.</Text>
          <Text className="text-frost/45 mb-8 leading-relaxed">
            Enter your email and we'll send a one-time code — no password needed.
          </Text>

          {/* Email input */}
          <TextInput
            className="bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-frost text-base mb-3"
            placeholder="your@email.com"
            placeholderTextColor="rgba(248,247,255,0.25)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={handleSendLink}
            editable={!loading}
          />

          {/* Error */}
          {error ? (
            <Text className="text-red-400 text-sm mb-3 text-center">{error}</Text>
          ) : null}

          {/* CTA */}
          <TouchableOpacity
            onPress={handleSendLink}
            disabled={loading || !email.trim()}
            className="bg-amber rounded-2xl py-4 items-center mt-2"
            style={{ opacity: loading || !email.trim() ? 0.5 : 1 }}
          >
            {loading ? (
              <ActivityIndicator color="#1A1A2E" />
            ) : (
              <Text className="text-midnight font-bold text-base">Send code</Text>
            )}
          </TouchableOpacity>

          <Text className="text-frost/25 text-xs text-center mt-8 leading-relaxed">
            By continuing you agree to our Terms of Service and Privacy Policy.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
