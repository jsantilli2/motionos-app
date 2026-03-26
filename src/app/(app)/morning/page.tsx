'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Check, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getToday, DEFAULT_MORNING_CHECKLIST } from '@/lib/constants'
import { toast } from 'sonner'

export default function MorningProtocolPage() {
  const router = useRouter()
  const supabase = createClient()
  const today = getToday()

  const [checklistState, setChecklistState] = useState<Record<string, boolean>>({})
  const [must, setMust] = useState('')
  const [should, setShould] = useState('')
  const [extra, setExtra] = useState('')
  const [step, setStep] = useState(0) // 0 = checklist, 1 = plan, 2 = done
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Load existing checkin
    const { data: checkin } = await supabase
      .from('morning_checkins')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle()

    if (checkin?.checklist_state && typeof checkin.checklist_state === 'object') {
      setChecklistState(checkin.checklist_state as Record<string, boolean>)
      if (checkin.protocol_completed) setStep(2)
    }

    // Load existing plan
    const { data: plan } = await supabase
      .from('daily_plans')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle()

    if (plan) {
      setMust(plan.must_task)
      setShould(plan.should_task)
      setExtra(plan.extra_task)
    }
  }, [supabase, today])

  useEffect(() => { loadData() }, [loadData])

  const toggleItem = (key: string) => {
    setChecklistState(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const saveChecklist = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('morning_checkins').upsert({
      user_id: user.id,
      date: today,
      checklist_state: checklistState,
      protocol_completed: false,
    }, { onConflict: 'user_id,date' })

    setStep(1)
    setSaving(false)
  }

  const complete = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Save plan
    await supabase.from('daily_plans').upsert({
      user_id: user.id,
      date: today,
      must_task: must,
      should_task: should,
      extra_task: extra,
    }, { onConflict: 'user_id,date' })

    // Mark protocol complete
    await supabase.from('morning_checkins').upsert({
      user_id: user.id,
      date: today,
      checklist_state: checklistState,
      protocol_completed: true,
    }, { onConflict: 'user_id,date' })

    toast.success('Morning protocol complete')
    setStep(2)
    setSaving(false)
  }

  const allChecked = DEFAULT_MORNING_CHECKLIST.every(item => checklistState[item.key])

  if (step === 2) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight">Morning Protocol</h1>
        <Card>
          <CardContent className="p-6 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-foreground/10 flex items-center justify-center mx-auto">
              <Check className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground">Protocol complete for today.</p>
            <Button onClick={() => router.push('/timer')} className="gap-2">
              Start first block <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Morning Protocol</h1>
      <p className="text-sm text-muted-foreground">One step at a time. Check what you&apos;ve done.</p>

      {step === 0 && (
        <>
          <Card>
            <CardContent className="p-4 space-y-1">
              {DEFAULT_MORNING_CHECKLIST.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => toggleItem(key)}
                  className="flex items-center gap-3 w-full min-h-[48px] px-2 rounded-lg hover:bg-secondary/50 transition-colors touch-manipulation"
                >
                  <div className={cn(
                    'h-6 w-6 rounded-md border-2 flex items-center justify-center transition-all',
                    checklistState[key] ? 'bg-foreground border-foreground' : 'border-muted-foreground/30'
                  )}>
                    {checklistState[key] && <Check className="h-4 w-4 text-background" />}
                  </div>
                  <span className={cn('text-sm', checklistState[key] && 'text-muted-foreground line-through')}>{label}</span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Button onClick={saveChecklist} disabled={saving} className="w-full h-12">
            {allChecked ? 'All done — set today\'s plan' : 'Continue — set today\'s plan'}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </>
      )}

      {step === 1 && (
        <>
          <Card>
            <CardContent className="p-4 space-y-3">
              <p className="text-sm font-medium">Choose today&apos;s tasks</p>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-muted-foreground font-medium">Must</label>
                  <Input value={must} onChange={e => setMust(e.target.value)} placeholder="The one thing that matters most" className="h-11 text-base" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium">Should</label>
                  <Input value={should} onChange={e => setShould(e.target.value)} placeholder="Important but secondary" className="h-11 text-base" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-medium">If-extra</label>
                  <Input value={extra} onChange={e => setExtra(e.target.value)} placeholder="Bonus if energy allows" className="h-11 text-base" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Button onClick={complete} disabled={saving} className="w-full h-12">
            Complete protocol & start first block
          </Button>
        </>
      )}
    </div>
  )
}
