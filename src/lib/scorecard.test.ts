import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import { pillarWeek, scoreAverage, scoreOf } from './scorecard'
import type { Expense, Habit, HabitLog, ScorecardDay } from './types'

const today = '2026-11-25'
const card = (date: string, checks: ScorecardDay['checks']): ScorecardDay => ({ id: date, created_at: '', date, checks })

describe('karta dnia', () => {
  it('liczy tylko zaznaczone punkty', () => {
    expect(scoreOf(undefined)).toBe(0)
    expect(scoreOf(card(today, { word: true, move: true, phone: false }))).toBe(2)
  })

  it('średnia traktuje dni bez wpisu jako 0', () => {
    const rows = [card(today, { word: true, duties: true, work: true, move: true }), card(addDays(today, -1), { word: true, move: true })]
    expect(scoreAverage(rows, 3, today)).toBeCloseTo((4 + 2 + 0) / 3)
  })
})

describe('filary z ostatnich 7 dni', () => {
  const habits = [
    { id: 'h-train', preset: 'training' },
    { id: 'h-read', preset: 'reading' },
    { id: 'h-custom', preset: null },
  ] as unknown as Habit[]
  const log = (habit_id: string, date: string, value = 1) => ({ id: habit_id + date, created_at: '', habit_id, date, value }) as HabitLog

  it('łączy kartę dnia, nawyki i wpisy finansowe', () => {
    const w = pillarWeek(
      {
        scorecards: [card(today, { word: true, people: true }), card(addDays(today, -1), { duties: true })],
        habits,
        logs: [log('h-train', today), log('h-train', addDays(today, -2)), log('h-read', today), log('h-custom', today)],
        incomes: [],
        expenses: [{ id: 'e', created_at: '', amount: 20, category_id: 'c', date: addDays(today, -3) } as Expense],
      },
      today,
    )
    expect(w).toEqual({ character: 2, competence: 1, health: 2, money: 1, joy: 1 })
  })

  it('pomija wpisy starsze niż 7 dni i wyzerowane logi', () => {
    const w = pillarWeek(
      { scorecards: [card(addDays(today, -7), { word: true })], habits, logs: [log('h-train', today, 0)], incomes: [], expenses: [] },
      today,
    )
    expect(w).toEqual({ character: 0, competence: 0, health: 0, money: 0, joy: 0 })
  })
})
