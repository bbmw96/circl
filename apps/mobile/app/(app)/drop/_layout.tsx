import { Stack } from 'expo-router'

/**
 * Drop flow uses a modal-style presentation so the tab bar is not visible
 * while the user is composing their daily drop.
 */
export default function DropLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, presentation: 'modal' }}>
      <Stack.Screen name="new" />
    </Stack>
  )
}
