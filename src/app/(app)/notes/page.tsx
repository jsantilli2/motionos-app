'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Trash2, Plus } from 'lucide-react'
import { getToday } from '@/lib/constants'
import { toast } from 'sonner'
import { format } from 'date-fns'
import type { Tables } from '@/lib/types/database'

const QUICK_NOTES = [
  'Slept terribly',
  'Argument in morning',
  'Med timing changed',
  'Legal fire took over day',
  'Body doubling helped',
  'High anxiety day',
  'Good energy today',
]

export default function NotesPage() {
  const supabase = createClient()
  const today = getToday()
  const [notes, setNotes] = useState<Tables<'daily_notes'>[]>([])
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)

  const loadNotes = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('daily_notes')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('created_at', { ascending: false })

    setNotes(data || [])
  }, [supabase, today])

  useEffect(() => { loadNotes() }, [loadNotes])

  const addNote = async (content: string) => {
    if (!content.trim()) return
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase.from('daily_notes').insert({
      user_id: user.id,
      date: today,
      content: content.trim(),
    })

    setDraft('')
    loadNotes()
    setSaving(false)
  }

  const deleteNote = async (id: string) => {
    await supabase.from('daily_notes').delete().eq('id', id)
    loadNotes()
    toast.success('Note removed')
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Notes</h1>
      <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d')} — context for the day.</p>

      {/* Quick add */}
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addNote(draft)}
          placeholder="Add a note..."
          className="h-11 text-base flex-1"
        />
        <Button onClick={() => addNote(draft)} disabled={saving || !draft.trim()} size="icon" className="h-11 w-11">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Quick note chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_NOTES.map(q => (
          <button
            key={q}
            onClick={() => addNote(q)}
            className="text-xs px-2.5 py-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors touch-manipulation"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Existing notes */}
      {notes.length > 0 ? (
        <div className="space-y-2">
          {notes.map(note => (
            <Card key={note.id}>
              <CardContent className="p-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm">{note.content}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(note.created_at), 'h:mm a')}
                  </p>
                </div>
                <button onClick={() => deleteNote(note.id)} className="text-muted-foreground hover:text-destructive p-1 touch-manipulation">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">No notes today yet.</p>
      )}
    </div>
  )
}
