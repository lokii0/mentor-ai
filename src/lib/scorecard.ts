// Karta dnia (PRD v2 5.3): 7 punktów, wynik 0–7 zasila pierścień na ekranie Dziś.
// Filary (PRD v2 5.2): ile z ostatnich 7 dni miało jakąkolwiek aktywność w danym filarze.
import { lastNDays, todayKey } from './dates'
import type { Expense, Habit, HabitLog, HabitPreset, Income, ScorecardDay, ScoreKey } from './types'

export const SCORE_KEYS: ScoreKey[] = ['word', 'duties', 'work', 'move', 'phone', 'people', 'tomorrow']

export const SCORE_LABELS: Record<ScoreKey, { pl: string; en: string }> = {
  word: { pl: 'Dotrzymałem słowa', en: 'I kept my word' },
  duties: { pl: 'Zająłem się obowiązkami', en: 'I handled my responsibilities' },
  work: { pl: 'Skupiona nauka lub praca', en: 'Focused study or work' },
  move: { pl: 'Ruszyłem ciało', en: 'I moved my body' },
  phone: { pl: 'Kontrolowałem telefon', en: 'I controlled my phone' },
  people: { pl: 'Zrobiłem coś dla kogoś', en: 'I did something for someone' },
  tomorrow: { pl: 'Przygotowałem jutro', en: 'I prepared tomorrow' },
}

export function scoreOf(row: ScorecardDay | undefined): number {
  if (!row) return 0
  return SCORE_KEYS.reduce((n, k) => n + (row.checks[k] ? 1 : 0), 0)
}

export function scorecardFor(rows: ScorecardDay[], date: string = todayKey()): ScorecardDay | undefined {
  return rows.find((r) => r.date === date)
}

/** Średni wynik z ostatnich `n` dni; dni bez wpisu liczą się jako 0. Liczy się wzorzec, nie pojedynczy dzień. */
export function scoreAverage(rows: ScorecardDay[], n = 30, end: string = todayKey()): number {
  const days = lastNDays(n, end)
  const byDate = new Map(rows.map((r) => [r.date, r]))
  return days.reduce((sum, d) => sum + scoreOf(byDate.get(d)), 0) / days.length
}

export type PillarKey = 'character' | 'competence' | 'health' | 'money' | 'joy'

export const PILLARS: { key: PillarKey; pl: string; en: string; color: string }[] = [
  { key: 'character', pl: 'Charakter', en: 'Character', color: 'var(--p-character)' },
  { key: 'competence', pl: 'Kompetencje', en: 'Competence', color: 'var(--p-competence)' },
  { key: 'health', pl: 'Zdrowie', en: 'Health', color: 'var(--p-health)' },
  { key: 'money', pl: 'Finanse', en: 'Money', color: 'var(--p-money)' },
  { key: 'joy', pl: 'Relacje', en: 'People', color: 'var(--p-joy)' },
]

const SCORE_PILLAR: Record<ScoreKey, PillarKey> = {
  word: 'character',
  duties: 'character',
  tomorrow: 'character',
  phone: 'character',
  work: 'competence',
  move: 'health',
  people: 'joy',
}

const PRESET_PILLAR: Partial<Record<HabitPreset, PillarKey>> = {
  learning: 'competence',
  reading: 'competence',
  creating: 'competence',
  brainstorm: 'competence',
  outreach: 'money',
  water: 'health',
  meals: 'health',
  training: 'health',
  guitar: 'joy',
}

/**
 * Dla każdego filaru: liczba dni (0–7) z ostatnich 7, w których coś się w nim wydarzyło.
 * Źródła: punkty karty dnia, zalogowane nawyki (wg presetu) oraz wpisy przychodów i wydatków.
 * Dopóki nawyki nie mają własnego pola filaru, nawyk bez presetu nie liczy się do żadnego.
 */
export function pillarWeek(
  src: { scorecards: ScorecardDay[]; habits: Habit[]; logs: HabitLog[]; incomes: Income[]; expenses: Expense[] },
  end: string = todayKey(),
): Record<PillarKey, number> {
  const days = lastNDays(7, end)
  const active: Record<PillarKey, Set<string>> = { character: new Set(), competence: new Set(), health: new Set(), money: new Set(), joy: new Set() }
  const inRange = new Set(days)

  for (const row of src.scorecards) {
    if (!inRange.has(row.date)) continue
    for (const k of SCORE_KEYS) if (row.checks[k]) active[SCORE_PILLAR[k]].add(row.date)
  }
  const presetOf = new Map(src.habits.map((h) => [h.id, h.preset ?? null]))
  for (const l of src.logs) {
    if (!inRange.has(l.date) || l.value <= 0) continue
    const preset = presetOf.get(l.habit_id)
    const pillar = preset ? PRESET_PILLAR[preset] : undefined
    if (pillar) active[pillar].add(l.date)
  }
  for (const row of [...src.incomes, ...src.expenses]) if (inRange.has(row.date)) active.money.add(row.date)

  return { character: active.character.size, competence: active.competence.size, health: active.health.size, money: active.money.size, joy: active.joy.size }
}
