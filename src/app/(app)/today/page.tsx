'use client'

import { useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { Timer, ShieldAlert, Sun, BookOpen, Check, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useDailyData } from '@/hooks/use-daily-data'
import { getDayPart } from '@/lib/constants'

function TaskRow({ label, value, onSave, color }: { label: string; value: string; onSave: (v: string) => void; color: string }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)

  const save = () => {
    onSave(draft)
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={color}>{label}</Badge>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className="h-10 text-base flex-1"
          autoFocus
          placeholder={`What's the ${label.toLowerCase()} today?`}
        />
      </div>
    )
  }

  return (
    <button
      onClick={() => { setDraft(value); setEditing(true) }}
      className="flex items-center gap-2 w-full text-left min-h-[44px] group touch-manipulation"
    >
      <Badge variant="outline" className={color}>{label}</Badge>
      <span className={value ? 'text-sm text-foreground flex-1' : 'text-sm text-muted-foreground flex-1 italic'}>
        {value || `Tap to set ${label.toLowerCase()}`}
      </span>
      <Pencil className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
    </button>
  )
}

export default function TodayPage() {
  const { plan, morningCheckin, eveningCheckin, upsertPlan, loading, executionMinutes, executionBeforeNoon } = useDailyData()
  const dayPart = getDayPart()

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading...</div>
  }

  const dayPartLabel = dayPart === 'morning' ? '☀️ Morning' : dayPart === 'afternoon' ? '🌤 Afternoon' : '🌙 Evening'

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-baseline justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Today</h1>
          <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d')} · {dayPartLabel}</p>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <div>{executionBeforeNoon}m before noon</div>
          <div>{executionMinutes}m total</div>
        </div>
      </div>

      {/* Daily Plan */}
      <Card>
        <CardContent className="p-4 space-y-2">
          <TaskRow
            label="Must"
            value={plan?.must_task || ''}
            onSave={(v) => upsertPlan({ must_task: v })}
            color="border-foreground text-foreground"
          />
          <TaskRow
            label="Should"
            value={plan?.should_task || ''}
            onSave={(v) => upsertPlan({ should_task: v })}
            color="border-muted-foreground text-muted-foreground"
          />
          <TaskRow
            label="Extra"
            value={plan?.extra_task || ''}
            onSave={(v) => upsertPlan({ extra_task: v })}
            color="border-muted-foreground/50 text-muted-foreground/70"
          />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/timer">
          <Button variant="outline" className="w-full h-14 text-sm font-medium gap-2 touch-manipulation">
            <Timer className="h-4 w-4" />
            Start Ugly 25
          </Button>
        </Link>
        <Link href="/anti-spin">
          <Button variant="outline" className="w-full h-14 text-sm font-medium gap-2 touch-manipulation">
            <ShieldAlert className="h-4 w-4" />
            Anti-Spin
          </Button>
        </Link>
        <Link href="/morning">
          <Button variant="outline" className="w-full h-14 text-sm font-medium gap-2 touch-manipulation">
            <Sun className="h-4 w-4" />
            Morning Protocol
          </Button>
        </Link>
        <Link href="/log?tab=avoidance">
          <Button variant="outline" className="w-full h-14 text-sm font-medium gap-2 touch-manipulation">
            <BookOpen className="h-4 w-4" />
            Log Avoidance
          </Button>
        </Link>
      </div>

      {/* Check-in Status */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Check-ins</span>
            <div className="flex gap-4">
              <Link href="/log?tab=morning" className="flex items-center gap-1.5 text-sm touch-manipulation">
                {morningCheckin ? (
                  <Check className="h-4 w-4 text-foreground" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-muted-foreground/30" />
                )}
                <span className={morningCheckin ? 'text-foreground' : 'text-muted-foreground'}>Morning</span>
              </Link>
              <Link href="/evening" className="flex items-center gap-1.5 text-sm touch-manipulation">
                {eveningCheckin ? (
                  <Check className="h-4 w-4 text-foreground" />
                ) : (
                  <span className="h-4 w-4 rounded-full border border-muted-foreground/30" />
                )}
                <span className={eveningCheckin ? 'text-foreground' : 'text-muted-foreground'}>Evening</span>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sub-nav links */}
      <div className="flex flex-wrap gap-2">
        <Link href="/structure">
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">External Structure</Button>
        </Link>
        <Link href="/notes">
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">Notes</Button>
        </Link>
        <Link href="/evening">
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground">Evening Reset</Button>
        </Link>
      </div>
    </div>
  )
}
