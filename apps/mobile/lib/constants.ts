export const COLOURS = {
  midnight: '#1A1A2E',
  amber: '#E8A838',
  mint: '#4ECCA3',
  frost: '#F8F7FF',
  /** Semi-transparent frost variants */
  frost80: 'rgba(248,247,255,0.80)',
  frost50: 'rgba(248,247,255,0.50)',
  frost30: 'rgba(248,247,255,0.30)',
  frost10: 'rgba(248,247,255,0.10)',
  /** Amber with opacity */
  amber20: 'rgba(232,168,56,0.20)',
  /** White with opacity */
  white05: 'rgba(255,255,255,0.05)',
  white10: 'rgba(255,255,255,0.10)',
} as const

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const

export const REACTIONS = ['❤️', '🔥', '💪', '👏', '🎉'] as const
export type Reaction = (typeof REACTIONS)[number]

export const DROP_CHAR_LIMIT = 200

export const TAGLINE = 'The daily check-in for the people who matter.'
