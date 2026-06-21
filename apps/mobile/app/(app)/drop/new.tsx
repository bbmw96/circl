import { useState, useRef } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as ImagePicker from 'expo-image-picker'
import { Image } from 'expo-image'
import { Audio } from 'expo-av'
import * as Haptics from 'expo-haptics'
import { supabase } from '@/lib/supabase'
import { DROP_CHAR_LIMIT, COLOURS } from '@/lib/constants'
import type { CircleWithMyMembership } from '@/lib/database.types'

type DropType = 'text' | 'photo' | 'voice'

export default function NewDropScreen() {
  const router = useRouter()
  const [dropType, setDropType] = useState<DropType>('text')
  const [text, setText] = useState('')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [photoCaption, setPhotoCaption] = useState('')
  const [recording, setRecording] = useState<Audio.Recording | null>(null)
  const [voiceUri, setVoiceUri] = useState<string | null>(null)
  const [voiceDuration, setVoiceDuration] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [circles, setCircles] = useState<CircleWithMyMembership[]>([])
  const [selectedCircles, setSelectedCircles] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [circlesLoaded, setCirclesLoaded] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Load circles on mount
  useState(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const today = new Date().toISOString().split('T')[0]

      const { data } = await supabase
        .from('circle_members')
        .select('streak, longest_streak, last_drop_date, circles(*)')
        .eq('user_id', user.id)

      if (data) {
        const mapped = (data as any[]).map((row) => ({
          ...row.circles,
          my_streak: row.streak,
          my_longest_streak: row.longest_streak,
          last_drop_date: row.last_drop_date,
          has_dropped_today: row.last_drop_date === today,
        }))
        setCircles(mapped)
        // Pre-select circles where user hasn't dropped yet
        setSelectedCircles(mapped.filter((c) => !c.has_dropped_today).map((c) => c.id))
        setCirclesLoaded(true)
      }
    })()
  })

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need access to your photos to share images.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    })
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri)
      setDropType('photo')
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need camera access to take photos.')
      return
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
      allowsEditing: true,
      aspect: [4, 3],
    })
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri)
      setDropType('photo')
    }
  }

  async function startRecording() {
    const { status } = await Audio.requestPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'We need microphone access to record voice notes.')
      return
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    })

    const { recording: rec } = await Audio.Recording.createAsync(
      Audio.RecordingOptionsPresets.HIGH_QUALITY
    )
    setRecording(rec)
    setIsRecording(true)
    setVoiceDuration(0)
    setDropType('voice')
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    timerRef.current = setInterval(() => {
      setVoiceDuration((d) => d + 1)
    }, 1000)
  }

  async function stopRecording() {
    if (!recording) return
    clearInterval(timerRef.current!)
    setIsRecording(false)

    await recording.stopAndUnloadAsync()
    const uri = recording.getURI()
    setVoiceUri(uri)
    setRecording(null)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  function toggleCircle(id: string) {
    setSelectedCircles((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  async function handlePost() {
    if (selectedCircles.length === 0) {
      Alert.alert('Select a circle', 'Choose at least one circle to share your drop with.')
      return
    }

    if (dropType === 'text' && !text.trim()) {
      Alert.alert('Write something', 'Add some text to your drop before posting.')
      return
    }

    setLoading(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setLoading(false); return }

    let mediaUrl: string | null = null

    // Upload photo
    if (dropType === 'photo' && photoUri) {
      const ext = photoUri.split('.').pop() ?? 'jpg'
      const path = `drops/${user.id}/${Date.now()}.${ext}`
      const blob = await fetch(photoUri).then((r) => r.blob())
      const { data: uploaded } = await supabase.storage
        .from('drops')
        .upload(path, blob, { contentType: `image/${ext}` })
      if (uploaded) {
        const { data: { publicUrl } } = supabase.storage.from('drops').getPublicUrl(path)
        mediaUrl = publicUrl
      }
    }

    // Upload voice
    if (dropType === 'voice' && voiceUri) {
      const path = `drops/${user.id}/${Date.now()}.m4a`
      const blob = await fetch(voiceUri).then((r) => r.blob())
      const { data: uploaded } = await supabase.storage
        .from('drops')
        .upload(path, blob, { contentType: 'audio/mp4' })
      if (uploaded) {
        const { data: { publicUrl } } = supabase.storage.from('drops').getPublicUrl(path)
        mediaUrl = publicUrl
      }
    }

    // Insert a drop for each selected circle
    const inserts = selectedCircles.map((circleId) => ({
      circle_id: circleId,
      user_id: user.id,
      type: dropType,
      text_content: dropType === 'text' ? text.trim() : (dropType === 'photo' ? photoCaption : null),
      media_url: mediaUrl,
      duration_seconds: dropType === 'voice' ? voiceDuration : null,
      reactions: {},
    }))

    const { error } = await supabase.from('drops').insert(inserts)

    setLoading(false)

    if (error) {
      Alert.alert('Something went wrong', error.message)
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      router.replace('/(app)/circles')
    }
  }

  const canPost =
    selectedCircles.length > 0 &&
    (dropType === 'text' ? text.trim().length > 0
      : dropType === 'photo' ? !!photoUri
      : !!voiceUri)

  const formatDuration = (secs: number) =>
    `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`

  return (
    <SafeAreaView className="flex-1 bg-midnight" edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="px-5 pt-2 pb-4 flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-frost/50 text-base">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-frost font-black text-lg">Today's Drop</Text>
          <TouchableOpacity
            onPress={handlePost}
            disabled={!canPost || loading}
            className="bg-amber rounded-full px-5 py-2"
            style={{ opacity: !canPost || loading ? 0.4 : 1 }}
          >
            {loading ? (
              <ActivityIndicator color="#1A1A2E" size="small" />
            ) : (
              <Text className="text-midnight font-bold text-sm">Post</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Drop type selector */}
        <View className="flex-row px-5 gap-2 mb-6">
          {(['text', 'photo', 'voice'] as DropType[]).map((type) => {
            const icons: Record<DropType, string> = { text: '✍️', photo: '📷', voice: '🎙️' }
            const labels: Record<DropType, string> = { text: 'Text', photo: 'Photo', voice: 'Voice' }
            const active = dropType === type
            return (
              <TouchableOpacity
                key={type}
                onPress={() => setDropType(type)}
                className="flex-1 rounded-xl py-3 items-center flex-row justify-center gap-1.5"
                style={{
                  backgroundColor: active ? COLOURS.amber + '25' : COLOURS.white05,
                  borderWidth: 1,
                  borderColor: active ? COLOURS.amber : 'transparent',
                }}
              >
                <Text style={{ fontSize: 16 }}>{icons[type]}</Text>
                <Text
                  className="text-sm font-semibold"
                  style={{ color: active ? COLOURS.amber : COLOURS.frost50 }}
                >
                  {labels[type]}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* Content area */}
        <View className="px-5 mb-6">
          {dropType === 'text' && (
            <>
              <TextInput
                className="bg-white/5 rounded-2xl px-5 py-4 text-frost text-base min-h-32"
                style={{ textAlignVertical: 'top' }}
                placeholder="What are you working on today? Be honest: your circle is watching."
                placeholderTextColor="rgba(248,247,255,0.25)"
                value={text}
                onChangeText={(val) => setText(val.slice(0, DROP_CHAR_LIMIT))}
                multiline
                maxLength={DROP_CHAR_LIMIT}
              />
              <Text
                className="text-right text-xs mt-2"
                style={{
                  color:
                    text.length > DROP_CHAR_LIMIT - 20
                      ? '#E8A838'
                      : 'rgba(248,247,255,0.25)',
                }}
              >
                {text.length} / {DROP_CHAR_LIMIT}
              </Text>
            </>
          )}

          {dropType === 'photo' && (
            <View>
              {photoUri ? (
                <View>
                  <Image
                    source={{ uri: photoUri }}
                    style={{ width: '100%', height: 240, borderRadius: 16 }}
                    contentFit="cover"
                  />
                  <TouchableOpacity
                    onPress={() => setPhotoUri(null)}
                    className="absolute top-2 right-2 bg-midnight/80 rounded-full w-8 h-8 items-center justify-center"
                  >
                    <Text className="text-frost text-xs">✕</Text>
                  </TouchableOpacity>
                  <TextInput
                    className="bg-white/5 rounded-2xl px-5 py-3 text-frost text-sm mt-3"
                    placeholder="Add a caption... (optional)"
                    placeholderTextColor="rgba(248,247,255,0.25)"
                    value={photoCaption}
                    onChangeText={setPhotoCaption}
                  />
                </View>
              ) : (
                <View className="flex-row gap-3">
                  <TouchableOpacity
                    onPress={pickPhoto}
                    className="flex-1 bg-white/5 rounded-2xl h-40 items-center justify-center"
                  >
                    <Text style={{ fontSize: 32 }}>🖼️</Text>
                    <Text className="text-frost/50 text-sm mt-2">Choose from library</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={takePhoto}
                    className="flex-1 bg-white/5 rounded-2xl h-40 items-center justify-center"
                  >
                    <Text style={{ fontSize: 32 }}>📷</Text>
                    <Text className="text-frost/50 text-sm mt-2">Take a photo</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          {dropType === 'voice' && (
            <View className="items-center py-6">
              {voiceUri ? (
                <View className="items-center">
                  <Text style={{ fontSize: 48 }}>🎙️</Text>
                  <Text className="text-frost font-semibold mt-3">
                    Recording saved · {formatDuration(voiceDuration)}
                  </Text>
                  <TouchableOpacity
                    onPress={() => { setVoiceUri(null); setVoiceDuration(0) }}
                    className="mt-4"
                  >
                    <Text className="text-frost/40 text-sm">Record again</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View className="items-center">
                  <TouchableOpacity
                    onPress={isRecording ? stopRecording : startRecording}
                    className="w-24 h-24 rounded-full items-center justify-center"
                    style={{
                      backgroundColor: isRecording ? '#E8A838' : 'rgba(248,247,255,0.08)',
                      borderWidth: 2,
                      borderColor: isRecording ? '#E8A838' : 'rgba(248,247,255,0.15)',
                    }}
                  >
                    <Text style={{ fontSize: 36 }}>{isRecording ? '⏹' : '🎙️'}</Text>
                  </TouchableOpacity>
                  {isRecording ? (
                    <Text className="text-amber font-semibold mt-4">
                      {formatDuration(voiceDuration)} · Tap to stop
                    </Text>
                  ) : (
                    <Text className="text-frost/40 text-sm mt-4">Tap to start recording</Text>
                  )}
                </View>
              )}
            </View>
          )}
        </View>

        {/* Circle selector */}
        <View className="px-5">
          <Text className="text-frost/50 text-xs font-semibold uppercase tracking-widest mb-3">
            Post to
          </Text>
          {circles.map((circle) => {
            const selected = selectedCircles.includes(circle.id)
            return (
              <TouchableOpacity
                key={circle.id}
                onPress={() => toggleCircle(circle.id)}
                className="flex-row items-center py-3.5 border-b border-white/5"
              >
                <View
                  className="w-5 h-5 rounded-full mr-3 items-center justify-center"
                  style={{
                    backgroundColor: selected ? COLOURS.amber : 'transparent',
                    borderWidth: 1.5,
                    borderColor: selected ? COLOURS.amber : COLOURS.frost30,
                  }}
                >
                  {selected && <Text style={{ fontSize: 10, color: '#1A1A2E' }}>✓</Text>}
                </View>
                <Text style={{ fontSize: 18, marginRight: 10 }}>{circle.emoji}</Text>
                <Text className="text-frost font-medium flex-1">{circle.name}</Text>
                {circle.has_dropped_today && (
                  <Text className="text-mint text-xs">Dropped ✓</Text>
                )}
              </TouchableOpacity>
            )
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
