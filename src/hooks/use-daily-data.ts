'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getToday } from '@/lib/constants'
import type { Tables } from '@/lib/types/database'

export function useDailyData(date?: string) {
  const today = date || getToday()
  const supabase = createClient()

  const [plan, setPlan] = useState<Tables<'daily_plans'> | null>(null)
  const [morningCheckin, setMorningCheckin] = useState<Tables<'morning_checkins'> | null>(null)
  const [eveningCheckin, setEveningCheckin] = useState<Tables<'evening_checkins'> | null>(null)
  const [timerSessions, setTimerSessions] = useState<Tables<'timer_sessions'>[]>([])
  const [avoidanceLogs, setAvoidanceLogs] = useState<Tables<'avoidance_logs'>[]>([])
  const [notes, setNotes] = useState<Tables<'daily_notes'>[]>([])
  const [structureLog, setStructureLog] = useState<Tables<'structure_logs'> | null>(null)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)

    const [planRes, morningRes, eveningRes, timerRes, avoidRes, notesRes, structRes] = await Promise.all([
      supabase.from('daily_plans').select('*').eq('user_id', user.id).eq('date', today).maybeSingle(),
      supabase.from('morning_checkins').select('*').eq('user_id', user.id).eq('date', today).maybeSingle(),
      supabase.from('evening_checkins').select('*').eq('user_id', user.id).eq('date', today).maybeSingle(),
      supabase.from('timer_sessions').select('*').eq('user_id', user.id).eq('date', today).order('started_at', { ascending: true }),
      supabase.from('avoidance_logs').select('*').eq('user_id', user.id).eq('date', today).order('created_at', { ascending: false }),
      supabase.from('daily_notes').select('*').eq('user_id', user.id).eq('date', today).order('created_at', { ascending: false }),
      supabase.from('structure_logs').select('*').eq('user_id', user.id).eq('date', today).maybeSingle(),
    ])

    setPlan(planRes.data)
    setMorningCheckin(morningRes.data)
    setEveningCheckin(eveningRes.data)
    setTimerSessions(timerRes.data || [])
    setAvoidanceLogs(avoidRes.data || [])
    setNotes(notesRes.data || [])
    setStructureLog(structRes.data)
    setLoading(false)
  }, [supabase, today])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const upsertPlan = async (updates: { must_task?: string; should_task?: string; extra_task?: string; locked?: boolean }) => {
    if (!userId) return
    if (plan) {
      const { data } = await supabase
        .from('daily_plans')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', plan.id)
        .select()
        .single()
      if (data) setPlan(data)
    } else {
      const { data } = await supabase
        .from('daily_plans')
        .insert({ user_id: userId, date: today, ...updates })
        .select()
        .single()
      if (data) setPlan(data)
    }
  }

  const executionMinutes = timerSessions
    .filter(s => s.actual_duration && s.result !== 'bailed')
    .reduce((sum, s) => sum + (s.actual_duration || 0), 0)

  const executionBeforeNoon = timerSessions
    .filter(s => s.before_noon && s.actual_duration && s.result !== 'bailed')
    .reduce((sum, s) => sum + (s.actual_duration || 0), 0)

  return {
    plan, morningCheckin, eveningCheckin, timerSessions, avoidanceLogs, notes, structureLog,
    loading, userId, today, upsertPlan, refetch: fetchAll,
    executionMinutes, executionBeforeNoon,
  }
}
