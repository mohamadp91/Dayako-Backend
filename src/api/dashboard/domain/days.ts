import { InvalidRangeError } from './errors'
import { type DayRange, DEFAULT_RANGE_DAYS, MAX_RANGE_DAYS } from './value-objects'

// Iran has no daylight saving time since 2022: the offset is always +03:30.
const TEHRAN_OFFSET_MS = 3.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

/** The moment a Tehran calendar day ("2026-12-26") begins. */
export const dayStart = (day: string): Date =>
  new Date(Date.parse(`${day}T00:00:00.000Z`) - TEHRAN_OFFSET_MS)

/** The moment the day after it begins, which is where a range ending on `day` stops. */
export const dayAfter = (day: string): Date => new Date(dayStart(day).getTime() + DAY_MS)

/** The Tehran calendar day a moment falls on. */
export const dayKey = (at: Date): string =>
  new Date(at.getTime() + TEHRAN_OFFSET_MS).toISOString().slice(0, 10)

export const addDays = (day: string, amount: number): string =>
  new Date(Date.parse(`${day}T00:00:00.000Z`) + amount * DAY_MS).toISOString().slice(0, 10)

/** Every day from the first to the last, both included. */
export function daysBetween(from: string, to: string): string[] {
  const days: string[] = []
  for (let day = from; day <= to; day = addDays(day, 1)) days.push(day)
  return days
}

/**
 * The period asked for. With nothing given it is the last 30 days up to today; with only the
 * start it runs to today; with only the end it covers the 30 days before it.
 */
export function resolveRange(query: { from?: string; to?: string }, now: Date): DayRange {
  const to = query.to ?? dayKey(now)
  const from = query.from ?? addDays(to, -(DEFAULT_RANGE_DAYS - 1))
  const length = (Date.parse(to) - Date.parse(from)) / DAY_MS + 1
  if (from > to || length > MAX_RANGE_DAYS) throw new InvalidRangeError()
  return { from, to }
}
