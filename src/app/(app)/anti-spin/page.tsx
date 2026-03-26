'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ArrowRight, Timer, Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getToday } from '@/lib/constants'
import { toast } from 'sonner'

const STEPS = [
  {
    question: 'Am I doing the task, or designing how to do the task?',
    options: ['Doing', 'Designing'],
    nudge: 'If you\'re designing, switch to doing. Right now.',
  },
  {
    question: 'What is the next physical action?',
    input: true,
    placeholder: 'e.g. "Open the 2022 return folder"',
    examples: [
      'Open 2022 return folder',
      'Match 10 transactions',
      'Send one email requesting one document',
      'Draft first 5 lines',
    ],
  },
  {
    question: 'Can that action be done in 10 minutes?',
    options: ['Yes', 'No — needs shrinking'],
    nudge: 'Shrink it. What\'s the smallest start?',
  },
]

export default function AntiSpinPage() {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[]>(['', '', ''])
  const [nextAction, setNextAction] = useState('')

  const updateAnswer = (i: number, val: string) => {
    const newAnswers = [...answers]
    newAnswers[i] = val
    setAnswers(newAnswers)
  }

  const saveAsMust = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !nextAction) return

    await supabase.from('daily_plans').upsert({
      user_id: user.id,
      date: getToday(),
      must_task: nextAction,
    }, { onConflict: 'user_id,date' })

    toast.success('Saved as Must')
    router.push('/today')
  }

  const saveAsShould = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !nextAction) return

    await supabase.from('daily_plans').upsert({
      user_id: user.id,
      date: getToday(),
      should_task: nextAction,
    }, { onConflict: 'user_id,date' })

    toast.success('Saved as Should')
    router.push('/today')
  }

  const current = STEPS[step]
  const isComplete = step >= STEPS.length

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Anti-Spin</h1>
      <p className="text-sm text-muted-foreground">Stop spinning. Find the next action.</p>

      {/* Progress */}
      <div className="flex gap-1">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-all',
              i <= step ? 'bg-foreground' : 'bg-border'
            )}
          />
        ))}
      </div>

      {!isComplete && current && (
        <Card>
          <CardContent className="p-5 space-y-4">
            <p className="text-base font-medium">{current.question}</p>

            {current.options && (
              <div className="flex gap-3">
                {current.options.map((opt) => (
                  <Button
                    key={opt}
                    variant={answers[step] === opt ? 'default' : 'outline'}
                    className="flex-1 h-12 touch-manipulation"
                    onClick={() => {
                      updateAnswer(step, opt)
                      if (step === 0 && opt === 'Designing') {
                        // Show nudge briefly then advance
                      }
                      if (step === 2 && opt === 'No — needs shrinking') {
                        // Keep on same step to rethink
                        return
                      }
                      setTimeout(() => setStep(s => s + 1), 300)
                    }}
                  >
                    {opt}
                  </Button>
                ))}
              </div>
            )}

            {current.input && (
              <div className="space-y-3">
                <Input
                  value={answers[step]}
                  onChange={(e) => updateAnswer(step, e.target.value)}
                  placeholder={current.placeholder}
                  className="h-12 text-base"
                  autoFocus
                />
                {current.examples && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Examples:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {current.examples.map((ex) => (
                        <button
                          key={ex}
                          onClick={() => updateAnswer(step, ex)}
                          className="text-xs px-2.5 py-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors touch-manipulation"
                        >
                          {ex}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <Button
                  onClick={() => {
                    setNextAction(answers[step])
                    setStep(s => s + 1)
                  }}
                  disabled={!answers[step]}
                  className="w-full h-12 gap-2"
                >
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {answers[step] === 'Designing' && step === 0 && (
              <p className="text-sm text-muted-foreground italic">{current.nudge}</p>
            )}
            {answers[step] === 'No — needs shrinking' && step === 2 && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground italic">{current.nudge}</p>
                <Input
                  value={nextAction}
                  onChange={(e) => setNextAction(e.target.value)}
                  placeholder="Smallest possible start..."
                  className="h-12 text-base"
                />
                <Button
                  onClick={() => setStep(s => s + 1)}
                  disabled={!nextAction}
                  className="w-full h-12"
                >
                  Got it — this is the action
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {isComplete && (
        <div className="space-y-3">
          <Card>
            <CardContent className="p-5 text-center space-y-3">
              <p className="text-sm font-medium">Your next action:</p>
              <p className="text-lg font-semibold">{nextAction || answers[1]}</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button onClick={() => router.push('/timer')} className="h-14 gap-2">
              <Timer className="h-4 w-4" /> Start 10m now
            </Button>
            <Button onClick={saveAsMust} variant="outline" className="h-14 gap-2">
              <Save className="h-4 w-4" /> Save as Must
            </Button>
          </div>
          <Button onClick={saveAsShould} variant="ghost" className="w-full h-10 text-sm text-muted-foreground">
            Save as Should instead
          </Button>
          <Button onClick={() => { setStep(0); setAnswers(['', '', '']); setNextAction('') }} variant="ghost" className="w-full h-10 text-sm text-muted-foreground">
            Start over
          </Button>
        </div>
      )}
    </div>
  )
}
