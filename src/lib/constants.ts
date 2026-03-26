export const DEFAULT_TRIGGER_CATEGORIES = [
  'ambiguity',
  'boredom',
  'dread',
  'shame',
  'fatigue',
  'overwhelm',
  'distraction',
  'input-seeking',
  'system-redesign',
  'phone-wandering',
  'inbox-avoidance',
] as const

export const DEFAULT_MORNING_CHECKLIST = [
  { key: 'meds_taken', label: 'Meds taken' },
  { key: 'water', label: 'Water' },
  { key: 'protein', label: 'Protein' },
  { key: 'light', label: 'Light' },
  { key: 'movement', label: 'Movement' },
  { key: 'no_inbox_before_first_block', label: 'No inbox before first block' },
  { key: 'no_wandering', label: 'No wandering / no research' },
] as const

export const DEFAULT_STRUCTURE_ITEMS = [
  { key: 'body_doubling', label: 'Body doubling planned' },
  { key: 'public_checkin', label: 'Public check-in sent' },
  { key: 'coworking', label: 'Coworking session planned' },
  { key: 'visible_timer', label: 'Visible timer used' },
  { key: 'task_menu_night_before', label: 'Task menu made night before' },
  { key: 'planning_capped', label: 'Planning capped at 10 minutes' },
] as const

export const RATING_LABELS: Record<string, string> = {
  sleep_quality: 'Sleep quality',
  physical_energy: 'Physical energy',
  mental_clarity: 'Mental clarity',
  anxiety_tension: 'Anxiety / tension',
  shame_self_attack: 'Shame / self-attack',
}

export const EMOTION_STATES = [
  'anxious',
  'frustrated',
  'ashamed',
  'numb',
  'overwhelmed',
  'bored',
  'tired',
  'scattered',
  'restless',
  'ok',
] as const

export function getDayPart(): 'morning' | 'afternoon' | 'evening' {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

export function isBeforeNoon(): boolean {
  return new Date().getHours() < 12
}

export function formatTrigger(trigger: string): string {
  return trigger.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
