interface PgLikeError {
  code?: unknown
  detail?: unknown
  cause?: unknown
}

const SQLSTATE = /^[0-9A-Z]{5}$/

const asRecord = (value: unknown): PgLikeError | undefined =>
  typeof value === 'object' && value !== null ? (value as PgLikeError) : undefined

export function pgErrorCode(error: unknown): string | undefined {
  for (const candidate of [asRecord(error), asRecord(asRecord(error)?.cause)]) {
    if (typeof candidate?.code === 'string' && SQLSTATE.test(candidate.code)) return candidate.code
  }
  return undefined
}

export const isUniqueViolation = (error: unknown): boolean => pgErrorCode(error) === '23505'

export function uniqueViolationColumn(error: unknown): string | undefined {
  for (const candidate of [asRecord(error), asRecord(asRecord(error)?.cause)]) {
    if (typeof candidate?.detail === 'string') {
      const match = /^Key \(([^)=]+)\)=/.exec(candidate.detail)
      if (match?.[1]) return match[1]
    }
  }
  return undefined
}
