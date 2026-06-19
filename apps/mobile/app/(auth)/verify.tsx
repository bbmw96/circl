import { useState, useRef } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import { CirclLogo } from '@/components/CirclLogo'

export default function VerifyScreen() {
  const { email } = useLocalSearchParams<{ email: string }>()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resending, setResending] = useState(false)
  const router = useRouter()
  const inputRef = useRef<TextInput>(null)

  async function handleVerify() {
    if (otp.length < 6) return
    setLoading(true)
    setError('')

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: 'email',
    })

    setLoading(false)

    if (verifyError) {
      setError('That code is incorrect or has expired. Please try again.')
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
      setOtp('')
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      router.replace('/(app)/circles')
    }
  }

  async function handleResend() {
    setResending(true)
    await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    })
    setResending(false)
    setError('')
    setOtp('')
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-midnight"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View className="flex-1 justify-center px-6">
        {/* Logo */}
        <View className="items-center mb-14">
          <CirclLogo size={56} />
        </View>

        {/* Heading */}
        <Text className="text-frost text-3xl font-black mb-2">Check your inbox.</Text>
        <Text className="text-frost/45 mb-1 leading-relaxed">
          We've sent a 6-digit code to
        </Text>
        <Text className="text-amber font-semibold mb-8">{email}</Text>

        {/* OTP input */}
        <TextInput
          ref={inputRef}
          className="bg-white/5 border border-white/10 rounded-2xl px-5 py-5 text-frost text-2xl font-bold text-center tracking-widest mb-3"
          placeholder="000000"
          placeholderTextColor="rgba(248,247,255,0.15)"
          value={otp}
          onChangeText={(val) => {
            const digits = val.replace(/\D/g, '').slice(0, 6)
            setOtp(digits)
            if (digits.length === 6) handleVerify()
          }}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
        />

        {/* Error */}
        {error ? (
          <Text className="text-red-400 text-sm mb-3 text-center">{error}</Text>
        ) : null}

        {/* Verify CTA */}
        <TouchableOpacity
          onPress={handleVerify}
          disabled={loading || otp.length < 6}
          className="bg-amber rounded-2xl py-4 items-center mt-2"
          style={{ opacity: loading || otp.length < 6 ? 0.5 : 1 }}
        >
          {loading ? (
            <ActivityIndicator color="#1A1A2E" />
          ) : (
            <Text className="text-midnight font-bold text-base">Verify & sign in</Text>
          )}
        </TouchableOpacity>

        {/* Resend */}
        <View className="flex-row justify-center mt-6">
          <Text className="text-frost/35 text-sm">Didn't receive it? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resending}>
            <Text className="text-amber text-sm font-semibold">
              {resending ? 'Sending...' : 'Resend code'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Back */}
        <TouchableOpacity
          onPress={() => router.back()}
          className="items-center mt-4"
        >
          <Text className="text-frost/30 text-sm">Use a different email</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}
