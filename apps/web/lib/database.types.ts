export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          username: string
          avatar_url: string | null
          bio: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      circles: {
        Row: {
          id: string
          name: string
          goal: string
          description: string | null
          emoji: string
          streak: number
          rest_days_used: number
          created_by: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['circles']['Row'], 'id' | 'streak' | 'rest_days_used' | 'created_at'>
        Update: Partial<Database['public']['Tables']['circles']['Insert']>
      }
      circle_members: {
        Row: {
          id: string
          circle_id: string
          user_id: string
          role: 'owner' | 'member'
          joined_at: string
        }
        Insert: Omit<Database['public']['Tables']['circle_members']['Row'], 'id' | 'joined_at'>
        Update: Partial<Database['public']['Tables']['circle_members']['Insert']>
      }
      daily_drops: {
        Row: {
          id: string
          circle_id: string
          user_id: string
          type: 'text' | 'photo' | 'voice'
          content: string | null
          media_url: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['daily_drops']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['daily_drops']['Insert']>
      }
      reactions: {
        Row: {
          id: string
          drop_id: string
          user_id: string
          emoji: string
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['reactions']['Row'], 'id' | 'created_at'>
        Update: Partial<Omit<Database['public']['Tables']['reactions']['Row'], 'id' | 'created_at'>>
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'reaction' | 'drop_reminder' | 'ai_insight' | 'circle_invite'
          data: Json
          read: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['notifications']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
