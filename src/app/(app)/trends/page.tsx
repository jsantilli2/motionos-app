'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { subDays, format } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'

type RangeKey = '7' | '14' | '30'

interface DayData {
  date: string
  label: string
  sleep: number | null
  energy: number | null
  clarity: number | null
  anxiety: number | null
  shame: number | null
  protocol: boolean
  executionMinutes: number
  executionBeforeNoon: number
  avoidanceCount: number
  firstBlockDone: boolean
  ambiguityAvoidance: number
}

function generateInsights(data: DayData[]): string[] {
  const insights: string[] = []
  const valid = data.filter(d => d.sleep !== null)

  if (valid.length < 3) return ['Not enough data yet. Keep logging.']

  // Sleep vs clarity
  const highSleep = valid.filter(d => (d.sleep || 0) >= 4)
  const lowSleep = valid.filter(d => (d.sleep || 0) <= 2)
  if (highSleep.length >= 2 && lowSleep.length >= 2) {
    const avgClarityHigh = highSleep.reduce((s, d) => s + (d.clarity || 0), 0) / highSleep.length
    const avgClarityLow = lowSleep.reduce((s, d) => s + (d.clarity || 0), 0) / lowSleep.length
    if (avgClarityHigh - avgClarityLow >= 1) {
      insights.push('Better sleep is associated with higher mental clarity.')
    }
  }

  // Shame vs avoidance
  const highShame = valid.filter(d => (d.shame || 0) >= 4)
  if (highShame.length >= 2) {
    const avgAvoidHigh = highShame.reduce((s, d) => s + d.avoidanceCount, 0) / highShame.length
    const avgAvoidAll = valid.reduce((s, d) => s + d.avoidanceCount, 0) / valid.length
    if (avgAvoidHigh > avgAvoidAll * 1.3) {
      insights.push('You tend to avoid more on high shame days (4-5).')
    }
  }

  // Protocol vs execution
  const protocolDays = valid.filter(d => d.protocol)
  const noProtocolDays = valid.filter(d => !d.protocol)
  if (protocolDays.length >= 2 && noProtocolDays.length >= 2) {
    const avgExecProtocol = protocolDays.reduce((s, d) => s + d.executionBeforeNoon, 0) / protocolDays.length
    const avgExecNo = noProtocolDays.reduce((s, d) => s + d.executionBeforeNoon, 0) / noProtocolDays.length
    if (avgExecProtocol > avgExecNo + 5) {
      insights.push('Days with a completed morning protocol have more execution before noon.')
    }
  }

  // First block correlation
  const firstBlockDays = valid.filter(d => d.firstBlockDone)
  if (firstBlockDays.length >= 2) {
    const avgExecFirst = firstBlockDays.reduce((s, d) => s + d.executionMinutes, 0) / firstBlockDays.length
    const avgExecAll = valid.reduce((s, d) => s + d.executionMinutes, 0) / valid.length
    if (avgExecFirst > avgExecAll * 1.2) {
      insights.push('Completing the first block correlates with higher total daily execution.')
    }
  }

  // Ambiguity frequency
  const totalAmbiguity = valid.reduce((s, d) => s + d.ambiguityAvoidance, 0)
  const totalAvoidance = valid.reduce((s, d) => s + d.avoidanceCount, 0)
  if (totalAvoidance > 0 && totalAmbiguity / totalAvoidance > 0.3) {
    insights.push('Ambiguity is one of your most frequent avoidance triggers.')
  }

  if (insights.length === 0) {
    insights.push('Keep logging — patterns will emerge with more data.')
  }

  return insights
}

export default function TrendsPage() {
  const supabase = createClient()
  const [range, setRange] = useState<RangeKey>('7')
  const [data, setData] = useState<DayData[]>([])
  const [loading, setLoading] = useState(true)

  // Streaks
  const [protocolStreak, setProtocolStreak] = useState(0)
  const [firstBlockStreak, setFirstBlockStreak] = useState(0)
  const [logStreak, setLogStreak] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const days = parseInt(range)
    const startDate = format(subDays(new Date(), days - 1), 'yyyy-MM-dd')

    const [mornings, evenings, sessions, avoidances] = await Promise.all([
      supabase.from('morning_checkins').select('*').eq('user_id', user.id).gte('date', startDate).order('date'),
      supabase.from('evening_checkins').select('*').eq('user_id', user.id).gte('date', startDate).order('date'),
      supabase.from('timer_sessions').select('*').eq('user_id', user.id).gte('date', startDate).order('date'),
      supabase.from('avoidance_logs').select('*').eq('user_id', user.id).gte('date', startDate).order('date'),
    ])

    const morningMap = new Map(mornings.data?.map(m => [m.date, m]) || [])
    const eveningMap = new Map(evenings.data?.map(e => [e.date, e]) || [])
    void eveningMap // used for future evening metrics

    const dayData: DayData[] = []

    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd')
      const mc = morningMap.get(date)
      const daySessions = sessions.data?.filter(s => s.date === date) || []
      const dayAvoidances = avoidances.data?.filter(a => a.date === date) || []

      const execMinutes = daySessions.filter(s => s.actual_duration && s.result !== 'bailed').reduce((sum, s) => sum + (s.actual_duration || 0), 0)
      const execBeforeNoon = daySessions.filter(s => s.before_noon && s.actual_duration && s.result !== 'bailed').reduce((sum, s) => sum + (s.actual_duration || 0), 0)
      const firstBlockDone = daySessions.some(s => s.before_noon && s.result === 'completed')

      dayData.push({
        date,
        label: format(new Date(date + 'T12:00:00'), 'MMM d'),
        sleep: mc?.sleep_quality ?? null,
        energy: mc?.physical_energy ?? null,
        clarity: mc?.mental_clarity ?? null,
        anxiety: mc?.anxiety_tension ?? null,
        shame: mc?.shame_self_attack ?? null,
        protocol: mc?.protocol_completed || false,
        executionMinutes: execMinutes,
        executionBeforeNoon: execBeforeNoon,
        avoidanceCount: dayAvoidances.length,
        firstBlockDone,
        ambiguityAvoidance: dayAvoidances.filter(a => a.trigger_category === 'ambiguity').length,
      })
    }

    setData(dayData)

    // Calculate streaks (from most recent going back)
    let pStreak = 0, fStreak = 0, lStreak = 0
    for (let i = dayData.length - 1; i >= 0; i--) {
      if (dayData[i].protocol) pStreak++; else break
    }
    for (let i = dayData.length - 1; i >= 0; i--) {
      if (dayData[i].firstBlockDone) fStreak++; else break
    }
    for (let i = dayData.length - 1; i >= 0; i--) {
      if (dayData[i].sleep !== null) lStreak++; else break
    }
    setProtocolStreak(pStreak)
    setFirstBlockStreak(fStreak)
    setLogStreak(lStreak)
    setLoading(false)
  }, [supabase, range])

  useEffect(() => { loadData() }, [loadData])

  const insights = generateInsights(data)

  const RANGES: { key: RangeKey; label: string }[] = [
    { key: '7', label: '7 days' },
    { key: '14', label: '14 days' },
    { key: '30', label: '30 days' },
  ]

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading trends...</div>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Trends</h1>

      {/* Range selector */}
      <div className="flex gap-1 p-1 bg-secondary rounded-lg">
        {RANGES.map(r => (
          <button
            key={r.key}
            onClick={() => setRange(r.key)}
            className={cn(
              'flex-1 py-2 text-sm font-medium rounded-md transition-all touch-manipulation',
              range === r.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground'
            )}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Streaks */}
      <div className="grid grid-cols-3 gap-2">
        <Card><CardContent className="p-3 text-center">
          <div className="text-2xl font-semibold">{protocolStreak}</div>
          <div className="text-xs text-muted-foreground">Protocol streak</div>
        </CardContent></Card>
        <Card><CardContent className="p-3 text-center">
          <div className="text-2xl font-semibold">{firstBlockStreak}</div>
          <div className="text-xs text-muted-foreground">First block streak</div>
        </CardContent></Card>
        <Card><CardContent className="p-3 text-center">
          <div className="text-2xl font-semibold">{logStreak}</div>
          <div className="text-xs text-muted-foreground">Daily log streak</div>
        </CardContent></Card>
      </div>

      {/* Execution Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium mb-3">Execution minutes</p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} width={30} />
                <Tooltip />
                <Line type="monotone" dataKey="executionMinutes" stroke="currentColor" strokeWidth={2} dot={false} name="Total" />
                <Line type="monotone" dataKey="executionBeforeNoon" stroke="currentColor" strokeWidth={1} strokeDasharray="4 4" dot={false} name="Before noon" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Mood Chart */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium mb-3">Sleep & clarity</p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis domain={[1, 5]} tick={{ fontSize: 10 }} width={20} />
                <Tooltip />
                <Line type="monotone" dataKey="sleep" stroke="#888" strokeWidth={2} dot={false} name="Sleep" connectNulls />
                <Line type="monotone" dataKey="clarity" stroke="#555" strokeWidth={2} dot={false} name="Clarity" connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Shame & Avoidance */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium mb-3">Shame vs avoidance</p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} width={20} />
                <Tooltip />
                <Line type="monotone" dataKey="shame" stroke="#888" strokeWidth={2} dot={false} name="Shame (1-5)" connectNulls />
                <Line type="monotone" dataKey="avoidanceCount" stroke="#555" strokeWidth={2} dot={false} name="Avoidance events" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <p className="text-sm font-medium">Patterns</p>
          {insights.map((insight, i) => (
            <div key={i} className="flex gap-2 items-start">
              <Badge variant="secondary" className="text-xs shrink-0 mt-0.5">Pattern</Badge>
              <p className="text-sm text-muted-foreground">{insight}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
