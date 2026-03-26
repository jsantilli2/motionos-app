'use client'

import { cn } from '@/lib/utils'

interface RatingChipsProps {
  label: string
  value: number | null
  onChange: (value: number) => void
  max?: number
}

export function RatingChips({ label, value, onChange, max = 5 }: RatingChipsProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="flex gap-2">
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              'h-11 w-11 rounded-lg text-sm font-medium transition-all border',
              'active:scale-95 touch-manipulation',
              value === n
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  )
}

interface YesNoToggleProps {
  label: string
  value: boolean | null
  onChange: (value: boolean) => void
}

export function YesNoToggle({ label, value, onChange }: YesNoToggleProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(true)}
          className={cn(
            'h-10 px-4 rounded-lg text-sm font-medium transition-all border touch-manipulation',
            value === true
              ? 'bg-foreground text-background border-foreground'
              : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
          )}
        >
          Yes
        </button>
        <button
          type="button"
          onClick={() => onChange(false)}
          className={cn(
            'h-10 px-4 rounded-lg text-sm font-medium transition-all border touch-manipulation',
            value === false
              ? 'bg-foreground text-background border-foreground'
              : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
          )}
        >
          No
        </button>
      </div>
    </div>
  )
}

interface ChipSelectProps {
  label: string
  options: string[]
  value: string
  onChange: (value: string) => void
  formatLabel?: (value: string) => string
}

export function ChipSelect({ label, options, value, onChange, formatLabel }: ChipSelectProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={cn(
              'h-10 px-3 rounded-lg text-sm font-medium transition-all border touch-manipulation',
              value === option
                ? 'bg-foreground text-background border-foreground'
                : 'bg-background text-muted-foreground border-border hover:border-foreground/30'
            )}
          >
            {formatLabel ? formatLabel(option) : option}
          </button>
        ))}
      </div>
    </div>
  )
}
