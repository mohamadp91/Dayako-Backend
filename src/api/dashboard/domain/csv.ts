export type CsvCell = string | number | boolean | Date | null | undefined
export const UTF8_BOM = '\uFEFF'
const FORMULA_START = /^[=+\-@\t\r]/
function cell(value: CsvCell): string {
  if (value === null || value === undefined) return ''
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  if (typeof value === 'number') return String(value)
  const text = FORMULA_START.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}
export function toCsv(headers: string[], rows: CsvCell[][]): string {
  return `${UTF8_BOM}${[headers, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')}\r\n`
}
