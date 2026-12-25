import { type CursorKey, InvalidCursorError, type SearchSort } from '../domain'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const RELEVANCE = /^([123])\|(.+)$/

export function encodeCursor(sort: SearchSort, key: CursorKey): string {
  const payload = { s: sort, v: key.value, i: key.id, ...(key.fuzzy ? { f: 1 } : {}) }
  return Buffer.from(JSON.stringify(payload)).toString('base64url')
}

function validValue(sort: SearchSort, value: unknown): boolean {
  if (sort === 'newest') return typeof value === 'string' && !Number.isNaN(Date.parse(value))
  if (sort === 'relevance') {
    const match = typeof value === 'string' ? RELEVANCE.exec(value) : null
    return match !== null && !Number.isNaN(Date.parse(match[2] ?? ''))
  }
  return typeof value === 'number' && Number.isSafeInteger(value)
}

export function decodeCursor(sort: SearchSort, raw: string): CursorKey {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    if (typeof parsed !== 'object' || parsed === null) throw new InvalidCursorError()
    const { s, v, i, f } = parsed as { s?: unknown; v?: unknown; i?: unknown; f?: unknown }
    if (s !== sort || typeof i !== 'string' || !UUID.test(i) || !validValue(sort, v)) {
      throw new InvalidCursorError()
    }
    return { value: v as string | number, id: i, ...(f === 1 ? { fuzzy: true } : {}) }
  } catch {
    throw new InvalidCursorError()
  }
}

export function cursorKeyOf(
  sort: SearchSort,
  item: {
    id: string
    publishedAt: Date | null
    price: number
    favoriteCount: number
    rank?: number
  },
): CursorKey {
  const published = (item.publishedAt ?? new Date(0)).toISOString()
  switch (sort) {
    case 'newest':
      return { value: published, id: item.id }
    case 'relevance':
      return { value: `${item.rank ?? 1}|${published}`, id: item.id }
    case 'popular':
      return { value: item.favoriteCount, id: item.id }
    default:
      return { value: item.price, id: item.id }
  }
}
