'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { YesNoToggle } from '@/components/rating-chips'
import { getToday } from '@/lib/constants'
import { toast } from 'sonner'
import { Lock, Check } from 'lucide-react'
import { format, addDays } from 'date-fns'

export default function EveningPage() {
  const router = useRouter()
  const supabase = createClient()
  const today = getToday()
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd')

  const [didStart, setDidStart] = useState<boolean | null>(null)
  const [didFinish, setDidFinish] = useState<boolean | null>(null)
  const [didProtect, setDidProtect] = useState<boolean | null>(null)
  const [whatHelped, setWhatHelped] = useState('')
  const [whatDerailed, setWhatDerailed] = useState('')
  const [tomorrowMust, setTomorrowMust] = useState('')
  const [tomorrowShould, setTomorrowShould] = useState('')
  const [tomorrowExtra, setTomorrowExtra] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: ec } = await supabase.from('evening_checkins').select('*').eq('user_id', user.id).eq('date', today).maybeSingle()
    if (ec) {
      setDidStart(ec.did_start)
      setDidFinish(ec.did_finish_ugly_thing)
      setDidProtect(ec.did_protect_first_block)
      setWhatHelped(ec.what_helped)
      setWhatDerailed(ec.what_derailed)
      setSaved(true)
    }

    const { data: tp } = await supabase.from('daily_plans').select('*').eq('user_id', user.id).eq('date', tomorrow).maybeSingle()
    if (tp) {
      setTomorrowMust(tp.must_task)
      setTomorrowShould(tp.should_task)
      setTomorrowExtra(tp.extra_task)
    }
  }, [supabase, today, tomorrow])

  useEffect(() => { loadData() }, [loadData])

  const save = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('evening_checkins').upsert({
      user_id: user.id,
      date: today,
      did_start: didStart,
      did_finish_ugly_thing: didFinish,
      did_protect_first_block: didProtect,
      what_helped: whatHelped,
      what_derailed: whatDerailed,
    }, { onConflict: 'user_id,date' })

    // Save tomorrow's plan
    if (tomorrowMust || tomorrowShould || tomorrowExtra) {
      await supabase.from('daily_plans').upsert({
        user_id: user.id,
        date: tomorrow,
        must_task: tomorrowMust,
        should_task: tomorrowShould,
        extra_task: tomorrowExtra,
      }, { onConflict: 'user_id,date' })
    }

    toast.success('Evening reset saved')
    setSaved(true)
    setSaving(false)
  }

  const lockDay = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('daily_plans').upsert({
      user_id: user.id,
      date: today,
      locked: true,
    }, { onConflict: 'user_id,date' })

    toast.success('Day closed')
    router.push('/today')
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Evening Reset</h1>
      <p className="text-sm text-muted-foreground">Close the day. No scoring, just noting.</p>

      <Card>
        <CardContent className="p-4 space-y-3">
          <YesNoToggle label="Did I start?" value={didStart} onChange={setDidStart} />
          <YesNoToggle label="Did I finish one ugly thing?" value={didFinish} onChange={setDidFinish} />
          <YesNoToggle label="Did I protect the first block?" value={didProtect} onChange={setDidProtect} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div>
            <label className="text-sm font-medium">What helped?</label>
            <Textarea value={whatHelped} onChange={e => setWhatHelped(e.target.value)} placeholder="Timer, body double, clear task..." className="text-base mt-1 min-h-[60px]" />
          </div>
          <div>
            <label className="text-sm font-medium">What derailed me?</label>
            <Textarea value={whatDerailed} onChange={e => setWhatDerailed(e.target.value)} placeholder="Inbox first, no plan, shame spiral..." className="text-base mt-1 min-h-[60px]" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-3">
          <p className="text-sm font-medium">Tomorrow&apos;s tasks</p>
          <div>
            <label className="text-xs text-muted-foreground">Must</label>
            <Input value={tomorrowMust} onChange={e => setTomorrowMust(e.target.value)} className="h-11 text-base" placeholder="Most important thing" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Should</label>
            <Input value={tomorrowShould} onChange={e => setTomorrowShould(e.target.value)} className="h-11 text-base" placeholder="Secondary priority" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">If-extra</label>
            <Input value={tomorrowExtra} onChange={e => setTomorrowExtra(e.target.value)} className="h-11 text-base" placeholder="Bonus" />
          </div>
        </CardContent>
      </Card>

      <Button onClick={save} disabled={saving} className="w-full h-12">
        {saved ? <><Check className="h-4 w-4 mr-2" /> Update evening reset</> : 'Save evening reset'}
      </Button>

      {saved && (
        <Button onClick={lockDay} variant="outline" className="w-full h-12 gap-2 text-muted-foreground">
          <Lock className="h-4 w-4" /> Close the day
        </Button>
      )}
    </div>
  )
}
