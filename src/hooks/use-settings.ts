'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/types/database'

type Settings = Tables<'user_settings'>

const DEFAULT_SETTINGS: Partial<Settings> = {
  focus_duration: 25,
  break_duration: 5,
  wake_time: '07:00',
  work_start_time: '09:00',
  morning_reminder_time: '07:30',
  first_block_reminder_time: '09:00',
  evening_reminder_time: '21:00',
  theme: 'system',
  notifications_enabled: false,
  morning_checklist_items: JSON.parse('["meds_taken","water","protein","light","movement","no_inbox_before_first_block","no_wandering"]'),
  custom_trigger_categories: [],
  custom_structure_items: [],
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchSettings = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('user_settings')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (data) {
      setSettings(data)
    } else {
      // Create default settings
      const { data: newSettings } = await supabase
        .from('user_settings')
        .insert({ user_id: user.id, ...DEFAULT_SETTINGS })
        .select()
        .single()
      if (newSettings) setSettings(newSettings)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const updateSettings = async (updates: Partial<Settings>) => {
    if (!settings) return
    const { data } = await supabase
      .from('user_settings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', settings.id)
      .select()
      .single()
    if (data) setSettings(data)
  }

  return { settings, loading, updateSettings, refetch: fetchSettings }
}
