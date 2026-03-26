'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getToday, DEFAULT_STRUCTURE_ITEMS } from '@/lib/constants'
import { toast } from 'sonner'

export default function StructurePage() {
  const supabase = createClient()
  const today = getToday()
  const [items, setItems] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)

  const loadData = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('structure_logs')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle()

    if (data?.items && typeof data.items === 'object' && !Array.isArray(data.items)) {
      setItems(data.items as Record<string, boolean>)
    }
  }, [supabase, today])

  useEffect(() => { loadData() }, [loadData])

  const toggle = (key: string) => {
    setItems(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const save = async () => {
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('structure_logs').upsert({
      user_id: user.id,
      date: today,
      items,
    }, { onConflict: 'user_id,date' })

    toast.success('Structure log saved')
    setSaving(false)
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">External Structure</h1>
      <p className="text-sm text-muted-foreground">Deliberate scaffolding for today.</p>

      <Card>
        <CardContent className="p-4 space-y-1">
          {DEFAULT_STRUCTURE_ITEMS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => toggle(key)}
              className="flex items-center gap-3 w-full min-h-[48px] px-2 rounded-lg hover:bg-secondary/50 transition-colors touch-manipulation"
            >
              <div className={cn(
                'h-6 w-6 rounded-md border-2 flex items-center justify-center transition-all',
                items[key] ? 'bg-foreground border-foreground' : 'border-muted-foreground/30'
              )}>
                {items[key] && <Check className="h-4 w-4 text-background" />}
              </div>
              <span className={cn('text-sm', items[key] && 'text-muted-foreground')}>{label}</span>
            </button>
          ))}
        </CardContent>
      </Card>

      <Button onClick={save} disabled={saving} className="w-full h-12">
        Save structure log
      </Button>
    </div>
  )
}
