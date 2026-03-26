'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { useSettings } from '@/hooks/use-settings'
import { useAuth } from '@/hooks/use-auth'
import { toast } from 'sonner'
import { LogOut, Download } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user } = useAuth()
  const { settings, loading, updateSettings } = useSettings()
  const [exporting, setExporting] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const exportData = async () => {
    setExporting(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [plans, mornings, evenings, sessions, avoidances, notes, structures] = await Promise.all([
      supabase.from('daily_plans').select('*').eq('user_id', user.id),
      supabase.from('morning_checkins').select('*').eq('user_id', user.id),
      supabase.from('evening_checkins').select('*').eq('user_id', user.id),
      supabase.from('timer_sessions').select('*').eq('user_id', user.id),
      supabase.from('avoidance_logs').select('*').eq('user_id', user.id),
      supabase.from('daily_notes').select('*').eq('user_id', user.id),
      supabase.from('structure_logs').select('*').eq('user_id', user.id),
    ])

    const exportObj = {
      exported_at: new Date().toISOString(),
      daily_plans: plans.data,
      morning_checkins: mornings.data,
      evening_checkins: evenings.data,
      timer_sessions: sessions.data,
      avoidance_logs: avoidances.data,
      daily_notes: notes.data,
      structure_logs: structures.data,
    }

    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `motionos-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    toast.success('Data exported')
    setExporting(false)
  }

  if (loading || !settings) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading settings...</div>
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>

      {/* Timer Settings */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <p className="text-sm font-medium">Timer</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Focus (minutes)</Label>
              <Input
                type="number"
                value={settings.focus_duration}
                onChange={e => updateSettings({ focus_duration: parseInt(e.target.value) || 25 })}
                className="h-11 text-base mt-1"
                min={1}
                max={120}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Break (minutes)</Label>
              <Input
                type="number"
                value={settings.break_duration}
                onChange={e => updateSettings({ break_duration: parseInt(e.target.value) || 5 })}
                className="h-11 text-base mt-1"
                min={1}
                max={30}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Settings */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <p className="text-sm font-medium">Schedule</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Wake time</Label>
              <Input
                type="time"
                value={settings.wake_time}
                onChange={e => updateSettings({ wake_time: e.target.value })}
                className="h-11 text-base mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Work start</Label>
              <Input
                type="time"
                value={settings.work_start_time}
                onChange={e => updateSettings({ work_start_time: e.target.value })}
                className="h-11 text-base mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reminders */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <p className="text-sm font-medium">Reminders</p>
          <p className="text-xs text-muted-foreground">Reminder times are saved. Browser notifications can be enabled when supported.</p>
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground">Morning check-in</Label>
              <Input
                type="time"
                value={settings.morning_reminder_time}
                onChange={e => updateSettings({ morning_reminder_time: e.target.value })}
                className="h-11 text-base mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">First block</Label>
              <Input
                type="time"
                value={settings.first_block_reminder_time}
                onChange={e => updateSettings({ first_block_reminder_time: e.target.value })}
                className="h-11 text-base mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Evening review</Label>
              <Input
                type="time"
                value={settings.evening_reminder_time}
                onChange={e => updateSettings({ evening_reminder_time: e.target.value })}
                className="h-11 text-base mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <p className="text-sm font-medium">Data</p>
          <Button onClick={exportData} disabled={exporting} variant="outline" className="w-full h-11 gap-2">
            <Download className="h-4 w-4" /> Export all data (JSON)
          </Button>
        </CardContent>
      </Card>

      <Separator />

      {/* Account */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <p className="text-sm font-medium">Account</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
          <Button onClick={handleLogout} variant="ghost" className="w-full h-11 gap-2 text-muted-foreground">
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
