const MAX_TOKENS = 6
const MAX_TOKEN_LENGTH = 40
const MAX_SEARCH_TEXT = 2000

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export function normalizeSearchText(value: string): string {
  return value
    .replace(/[ةۀە]/g, 'ه')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
    .replace(/[يىئ]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/[۰-۹٠-٩]/g, (digit) => {
      const persian = PERSIAN_DIGITS.indexOf(digit)
      return String(persian >= 0 ? persian : ARABIC_DIGITS.indexOf(digit))
    })
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

export function tokenizeSearch(query: string): string[] {
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  return [...new Set(words.map((word) => word.slice(0, MAX_TOKEN_LENGTH)))].slice(0, MAX_TOKENS)
}

export function nameMatchesTokens(name: string, tokens: string[]): boolean {
  const normalized = normalizeSearchText(name)
  return tokens.length > 0 && tokens.every((token) => normalized.includes(token))
}

const compact = (value: string): string => normalizeSearchText(value).replace(/ /g, '')

export function buildSearchText(input: {
  name: string
  sku: string
  partNumber: string | null
  specs: { value: string }[]
}): string {
  const parts = [input.name, input.sku, compact(input.sku)]
  if (input.partNumber) parts.push(input.partNumber, compact(input.partNumber))
  for (const spec of input.specs) parts.push(spec.value)
  return normalizeSearchText(parts.join(' ')).slice(0, MAX_SEARCH_TEXT)
}
