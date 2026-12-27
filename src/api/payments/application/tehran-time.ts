const OFFSET = 3.5 * 60 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000
export const dayStart = (day: string): Date => new Date(Date.parse(`${day}T00:00:00.000Z`) - OFFSET)
export const dayAfter = (day: string): Date => new Date(dayStart(day).getTime() + DAY)
export const dayKey = (at: Date): string =>
  new Date(at.getTime() + OFFSET).toISOString().slice(0, 10)
