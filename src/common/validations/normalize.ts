const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = PERSIAN_DIGITS.indexOf(digit)
    return String(persian >= 0 ? persian : ARABIC_DIGITS.indexOf(digit))
  })
}

export function normalizeLetters(value: string): string {
  return value.replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
}

export function normalizeText(value: string): string {
  return normalizeLetters(normalizeDigits(value.trim().toLowerCase()))
}
