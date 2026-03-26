'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Play, Pause, RotateCcw, Check, AlertTriangle, Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getToday, isBeforeNoon } from '@/lib/constants'
import { useSettings } from '@/hooks/use-settings'
import { toast } from 'sonner'

type TimerState = 'idle' | 'running' | 'paused' | 'break' | 'done'
type SessionResult = 'completed' | 'partial' | 'bailed'

export default function TimerPage() {
  const { settings } = useSettings()
  const focusDuration = (settings?.focus_duration || 25) * 60
  const breakDuration = (settings?.break_duration || 5) * 60

  const supabase = createClient()
  const [state, setState] = useState<TimerState>('idle')
  const [timeLeft, setTimeLeft] = useState(focusDuration)
  const [sessionStarted, setSessionStarted] = useState<Date | null>(null)
  const [note, setNote] = useState('')
  const [todaySessions, setTodaySessions] = useState<{ result: string | null; actual_duration: number | null }[]>([])

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    setTimeLeft(focusDuration)
  }, [focusDuration])

  const loadSessions = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('timer_sessions')
      .select('result, actual_duration')
      .eq('user_id', user.id)
      .eq('date', getToday())
    setTodaySessions(data || [])
  }, [supabase])

  useEffect(() => { loadSessions() }, [loadSessions])

  useEffect(() => {
    if (state === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!)
            setState('done')
            // Play a simple beep
            try {
              const ctx = new AudioContext()
              const osc = ctx.createOscillator()
              osc.frequency.value = 440
              osc.connect(ctx.destination)
              osc.start()
              setTimeout(() => osc.stop(), 200)
            } catch {}
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [state])

  const startTimer = () => {
    setTimeLeft(focusDuration)
    setSessionStarted(new Date())
    setNote('')
    setState('running')
  }

  const startBreak = () => {
    setTimeLeft(breakDuration)
    setState('break')
    // Auto-run break timer
    const iv = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(iv)
          setState('idle')
          setTimeLeft(focusDuration)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const saveSession = async (result: SessionResult) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !sessionStarted) return

    const elapsed = Math.round((Date.now() - sessionStarted.getTime()) / 1000 / 60)
    const actualMinutes = result === 'completed' ? (settings?.focus_duration || 25) : Math.max(1, elapsed)

    await supabase.from('timer_sessions').insert({
      user_id: user.id,
      date: getToday(),
      started_at: sessionStarted.toISOString(),
      ended_at: new Date().toISOString(),
      planned_duration: settings?.focus_duration || 25,
      actual_duration: actualMinutes,
      result,
      note,
      before_noon: isBeforeNoon(),
    })

    toast.success(result === 'completed' ? 'Block completed' : result === 'partial' ? 'Partial progress logged' : 'Session logged')
    loadSessions()
    startBreak()
  }

  const resetTimer = () => {
    setState('idle')
    setTimeLeft(focusDuration)
    setSessionStarted(null)
    setNote('')
  }

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  const totalMinutes = todaySessions
    .filter(s => s.actual_duration && s.result !== 'bailed')
    .reduce((sum, s) => sum + (s.actual_duration || 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="text-xl font-semibold tracking-tight">
          {state === 'break' ? 'Break' : 'Ugly 25'}
        </h1>
        <span className="text-sm text-muted-foreground">{totalMinutes}m executed today</span>
      </div>

      {/* Timer Display */}
      <Card>
        <CardContent className="p-8 flex flex-col items-center">
          <div className={cn(
            'text-7xl font-mono font-light tracking-tighter tabular-nums',
            state === 'running' && 'text-foreground',
            state === 'break' && 'text-muted-foreground',
            state === 'done' && 'text-foreground animate-pulse',
          )}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {state === 'idle' && 'Ready to start'}
            {state === 'running' && 'Focus time'}
            {state === 'paused' && 'Paused'}
            {state === 'break' && 'Take a breath'}
            {state === 'done' && 'Time\'s up'}
          </p>
        </CardContent>
      </Card>

      {/* Controls */}
      {state === 'idle' && (
        <Button onClick={startTimer} className="w-full h-14 text-base gap-2">
          <Play className="h-5 w-5" /> Start ugly block
        </Button>
      )}

      {state === 'running' && (
        <div className="flex gap-3">
          <Button onClick={() => setState('paused')} variant="outline" className="flex-1 h-14 gap-2">
            <Pause className="h-5 w-5" /> Pause
          </Button>
          <Button onClick={resetTimer} variant="ghost" className="h-14 gap-2">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      )}

      {state === 'paused' && (
        <div className="flex gap-3">
          <Button onClick={() => setState('running')} className="flex-1 h-14 gap-2">
            <Play className="h-5 w-5" /> Resume
          </Button>
          <Button onClick={resetTimer} variant="ghost" className="h-14 gap-2">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      )}

      {state === 'done' && (
        <div className="space-y-3">
          <Textarea
            placeholder="What did I actually do? (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="text-base min-h-[60px]"
          />
          <div className="grid grid-cols-3 gap-2">
            <Button onClick={() => saveSession('completed')} className="h-12 gap-1.5 text-xs">
              <Check className="h-4 w-4" /> Completed
            </Button>
            <Button onClick={() => saveSession('partial')} variant="secondary" className="h-12 gap-1.5 text-xs">
              <Minus className="h-4 w-4" /> Partial
            </Button>
            <Button onClick={() => saveSession('bailed')} variant="ghost" className="h-12 gap-1.5 text-xs">
              <AlertTriangle className="h-4 w-4" /> Bailed
            </Button>
          </div>
        </div>
      )}

      {state === 'break' && (
        <Button onClick={resetTimer} variant="outline" className="w-full h-12">
          Skip break
        </Button>
      )}

      {/* Quick bail during running */}
      {(state === 'running' || state === 'paused') && (
        <div className="flex gap-2 pt-2">
          <Button onClick={() => { setState('done') }} variant="ghost" size="sm" className="text-xs text-muted-foreground">
            End early & log
          </Button>
        </div>
      )}

      {/* Today's sessions */}
      {todaySessions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-2">
          {todaySessions.map((s, i) => (
            <Badge key={i} variant={s.result === 'completed' ? 'default' : 'secondary'} className="text-xs">
              {s.actual_duration}m · {s.result}
            </Badge>
          ))}
        </div>
      )}

      <audio ref={audioRef} />
    </div>
  )
}
