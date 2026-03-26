export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          updated_at?: string
        }
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          focus_duration: number
          break_duration: number
          wake_time: string
          work_start_time: string
          morning_reminder_time: string
          first_block_reminder_time: string
          evening_reminder_time: string
          theme: string
          morning_checklist_items: Json
          custom_trigger_categories: Json
          custom_structure_items: Json
          notifications_enabled: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          focus_duration?: number
          break_duration?: number
          wake_time?: string
          work_start_time?: string
          morning_reminder_time?: string
          first_block_reminder_time?: string
          evening_reminder_time?: string
          theme?: string
          morning_checklist_items?: Json
          custom_trigger_categories?: Json
          custom_structure_items?: Json
          notifications_enabled?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          focus_duration?: number
          break_duration?: number
          wake_time?: string
          work_start_time?: string
          morning_reminder_time?: string
          first_block_reminder_time?: string
          evening_reminder_time?: string
          theme?: string
          morning_checklist_items?: Json
          custom_trigger_categories?: Json
          custom_structure_items?: Json
          notifications_enabled?: boolean
          updated_at?: string
        }
      }
      daily_plans: {
        Row: {
          id: string
          user_id: string
          date: string
          must_task: string
          should_task: string
          extra_task: string
          locked: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          must_task?: string
          should_task?: string
          extra_task?: string
          locked?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          must_task?: string
          should_task?: string
          extra_task?: string
          locked?: boolean
          updated_at?: string
        }
      }
      morning_checkins: {
        Row: {
          id: string
          user_id: string
          date: string
          sleep_quality: number | null
          physical_energy: number | null
          mental_clarity: number | null
          anxiety_tension: number | null
          shame_self_attack: number | null
          meds_taken: boolean | null
          protocol_completed: boolean
          checklist_state: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          sleep_quality?: number | null
          physical_energy?: number | null
          mental_clarity?: number | null
          anxiety_tension?: number | null
          shame_self_attack?: number | null
          meds_taken?: boolean | null
          protocol_completed?: boolean
          checklist_state?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          sleep_quality?: number | null
          physical_energy?: number | null
          mental_clarity?: number | null
          anxiety_tension?: number | null
          shame_self_attack?: number | null
          meds_taken?: boolean | null
          protocol_completed?: boolean
          checklist_state?: Json
          updated_at?: string
        }
      }
      evening_checkins: {
        Row: {
          id: string
          user_id: string
          date: string
          physical_energy: number | null
          mental_clarity: number | null
          anxiety_tension: number | null
          shame_self_attack: number | null
          did_start: boolean | null
          did_finish_ugly_thing: boolean | null
          did_protect_first_block: boolean | null
          what_helped: string
          what_derailed: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          physical_energy?: number | null
          mental_clarity?: number | null
          anxiety_tension?: number | null
          shame_self_attack?: number | null
          did_start?: boolean | null
          did_finish_ugly_thing?: boolean | null
          did_protect_first_block?: boolean | null
          what_helped?: string
          what_derailed?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          physical_energy?: number | null
          mental_clarity?: number | null
          anxiety_tension?: number | null
          shame_self_attack?: number | null
          did_start?: boolean | null
          did_finish_ugly_thing?: boolean | null
          did_protect_first_block?: boolean | null
          what_helped?: string
          what_derailed?: string
          updated_at?: string
        }
      }
      timer_sessions: {
        Row: {
          id: string
          user_id: string
          date: string
          started_at: string
          ended_at: string | null
          planned_duration: number
          actual_duration: number | null
          result: 'completed' | 'partial' | 'bailed' | null
          note: string
          before_noon: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          started_at: string
          ended_at?: string | null
          planned_duration?: number
          actual_duration?: number | null
          result?: 'completed' | 'partial' | 'bailed' | null
          note?: string
          before_noon?: boolean
          created_at?: string
        }
        Update: {
          ended_at?: string | null
          actual_duration?: number | null
          result?: 'completed' | 'partial' | 'bailed' | null
          note?: string
        }
      }
      avoidance_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          avoided_task: string
          substitute_behavior: string
          trigger_category: string
          emotion_state: string
          time_of_day: string
          note: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          avoided_task: string
          substitute_behavior?: string
          trigger_category: string
          emotion_state?: string
          time_of_day?: string
          note?: string
          created_at?: string
        }
        Update: {
          avoided_task?: string
          substitute_behavior?: string
          trigger_category?: string
          emotion_state?: string
          time_of_day?: string
          note?: string
        }
      }
      daily_notes: {
        Row: {
          id: string
          user_id: string
          date: string
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          content: string
          created_at?: string
        }
        Update: {
          content?: string
        }
      }
      structure_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          items: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          items?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          items?: Json
          updated_at?: string
        }
      }
    }
  }
}

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
