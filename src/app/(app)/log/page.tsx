'use client'

import { useState, useCallback, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RatingChips, YesNoToggle, ChipSelect } from '@/components/rating-chips'
import { DEFAULT_TRIGGER_CATEGORIES, EMOTION_STATES, getToday, formatTrigger, getDayPart } from '@/lib/constants'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function LogContent() {
  const searchParams = useSearchParams()
  const initialTab = searchParams.get('tab') || 'morning'
  const [tab, setTab] = useState(initialTab)
  const supabase = createClient()
  const today = getToday()

  // Morning check-in state
  const [morning, setMorning] = useState({
    sleep_quality: null as number | null,
    physical_energy: null as number | null,
    mental_clarity: null as number | null,
    anxiety_tension: null as number | null,
    shame_self_attack: null as number | null,
    meds_taken: null as boolean | null,
  })

  // Evening check-in state
  const [evening, setEvening] = useState({
    physical_energy: null as number | null,
    mental_clarity: null as number | null,
    anxiety_tension: null as number | null,
    shame_self_attack: null as number | null,
  })

  // Avoidance log state
  const [avoidance, setAvoidance] = useState({
    avoided_task: '',
    substitute_behavior: '',
    trigger_category: '',
    emotion_state: '',
    time_of_day: getDayPart(),
    note: '',
  })

  const [savingMorning, setSavingMorning] = useState(false)
  const [savingEvening, setSavingEvening] = useState(false)
  const [savingAvoidance, setSavingAvoidance] = useState(false)
  const [morningExists, setMorningExists] = useState(false)
  const [eveningExists, setEveningExists] = useState(false)

  const loadExisting = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: mc } = await supabase.from('morning_checkins').select('*').eq('user_id', user.id).eq('date', today).maybeSingle()
    if (mc) {
      setMorningExists(true)
      setMorning({
        sleep_quality: mc.sleep_quality,
        physical_energy: mc.physical_energy,
        mental_clarity: mc.mental_clarity,
        anxiety_tension: mc.anxiety_tension,
        shame_self_attack: mc.shame_self_attack,
        meds_taken: mc.meds_taken,
      })
    }

    const { data: ec } = await supabase.from('evening_checkins').select('*').eq('user_id', user.id).eq('date', today).maybeSingle()
    if (ec) {
      setEveningExists(true)
      setEvening({
        physical_energy: ec.physical_energy,
        mental_clarity: ec.mental_clarity,
        anxiety_tension: ec.anxiety_tension,
        shame_self_attack: ec.shame_self_attack,
      })
    }
  }, [supabase, today])

  useEffect(() => { loadExisting() }, [loadExisting])

  const saveMorning = async () => {
    setSavingMorning(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (morningExists) {
      await supabase.from('morning_checkins').update({
        ...morning,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id).eq('date', today)
    } else {
      await supabase.from('morning_checkins').upsert({
        user_id: user.id,
        date: today,
        ...morning,
      }, { onConflict: 'user_id,date' })
    }

    toast.success('Morning check-in saved')
    setMorningExists(true)
    setSavingMorning(false)
  }

  const saveEvening = async () => {
    setSavingEvening(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('evening_checkins').upsert({
      user_id: user.id,
      date: today,
      ...evening,
    }, { onConflict: 'user_id,date' })

    toast.success('Evening check-in saved')
    setEveningExists(true)
    setSavingEvening(false)
  }

  const saveAvoidance = async () => {
    if (!avoidance.avoided_task || !avoidance.trigger_category) {
      toast.error('Add what you avoided and the trigger')
      return
    }
    setSavingAvoidance(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('avoidance_logs').insert({
      user_id: user.id,
      date: today,
      ...avoidance,
    })

    toast.success('Avoidance logged')
    setAvoidance({ avoided_task: '', substitute_behavior: '', trigger_category: '', emotion_state: '', time_of_day: getDayPart(), note: '' })
    setSavingAvoidance(false)
  }

  const TABS = [
    { key: 'morning', label: 'Morning' },
    { key: 'evening', label: 'Evening' },
    { key: 'avoidance', label: 'Avoidance' },
  ]

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Log</h1>

      {/* Tab bar */}
      <div className="flex gap-1 p-1 bg-secondary rounded-lg">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-md transition-all touch-manipulation',
              tab === t.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Morning Tab */}
      {tab === 'morning' && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">How are you starting today? Quick taps only.</p>
            <RatingChips label="Sleep quality" value={morning.sleep_quality} onChange={v => setMorning(p => ({ ...p, sleep_quality: v }))} />
            <RatingChips label="Physical energy" value={morning.physical_energy} onChange={v => setMorning(p => ({ ...p, physical_energy: v }))} />
            <RatingChips label="Mental clarity" value={morning.mental_clarity} onChange={v => setMorning(p => ({ ...p, mental_clarity: v }))} />
            <RatingChips label="Anxiety / tension" value={morning.anxiety_tension} onChange={v => setMorning(p => ({ ...p, anxiety_tension: v }))} />
            <RatingChips label="Shame / self-attack" value={morning.shame_self_attack} onChange={v => setMorning(p => ({ ...p, shame_self_attack: v }))} />
            <YesNoToggle label="Meds taken" value={morning.meds_taken} onChange={v => setMorning(p => ({ ...p, meds_taken: v }))} />
            <Button onClick={saveMorning} disabled={savingMorning} className="w-full h-12">
              {morningExists ? 'Update morning check-in' : 'Save morning check-in'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Evening Tab */}
      {tab === 'evening' && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">End of day. No judgment, just data.</p>
            <RatingChips label="Physical energy" value={evening.physical_energy} onChange={v => setEvening(p => ({ ...p, physical_energy: v }))} />
            <RatingChips label="Mental clarity" value={evening.mental_clarity} onChange={v => setEvening(p => ({ ...p, mental_clarity: v }))} />
            <RatingChips label="Anxiety / tension" value={evening.anxiety_tension} onChange={v => setEvening(p => ({ ...p, anxiety_tension: v }))} />
            <RatingChips label="Shame / self-attack" value={evening.shame_self_attack} onChange={v => setEvening(p => ({ ...p, shame_self_attack: v }))} />
            <Button onClick={saveEvening} disabled={savingEvening} className="w-full h-12">
              {eveningExists ? 'Update evening check-in' : 'Save evening check-in'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Avoidance Tab */}
      {tab === 'avoidance' && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <p className="text-sm text-muted-foreground">Log avoidance without shame. Just capture it.</p>
            <div>
              <label className="text-sm font-medium">What did you avoid?</label>
              <Input value={avoidance.avoided_task} onChange={e => setAvoidance(p => ({ ...p, avoided_task: e.target.value }))} placeholder="The task you skipped" className="h-11 text-base mt-1" />
            </div>
            <div>
              <label className="text-sm font-medium">What did you do instead?</label>
              <Input value={avoidance.substitute_behavior} onChange={e => setAvoidance(p => ({ ...p, substitute_behavior: e.target.value }))} placeholder="Scrolled phone, reorganized, etc." className="h-11 text-base mt-1" />
            </div>
            <ChipSelect
              label="Trigger"
              options={[...DEFAULT_TRIGGER_CATEGORIES]}
              value={avoidance.trigger_category}
              onChange={v => setAvoidance(p => ({ ...p, trigger_category: v }))}
              formatLabel={formatTrigger}
            />
            <ChipSelect
              label="Emotional state"
              options={[...EMOTION_STATES]}
              value={avoidance.emotion_state}
              onChange={v => setAvoidance(p => ({ ...p, emotion_state: v }))}
              formatLabel={s => s.charAt(0).toUpperCase() + s.slice(1)}
            />
            <div>
              <label className="text-sm font-medium">Note (optional)</label>
              <Textarea value={avoidance.note} onChange={e => setAvoidance(p => ({ ...p, note: e.target.value }))} placeholder="Any context..." className="text-base mt-1 min-h-[60px]" />
            </div>
            <Button onClick={saveAvoidance} disabled={savingAvoidance} className="w-full h-12">
              Log avoidance
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default function LogPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading...</div>}>
      <LogContent />
    </Suspense>
  )
}
