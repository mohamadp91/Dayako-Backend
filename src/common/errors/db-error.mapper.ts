import { pgErrorCode, uniqueViolationColumn } from '@common/db'

export interface MappedDatabaseError {
  status: 400 | 409
  code: string
  key: string
  args?: Record<string, string>
}

export function mapDatabaseError(error: unknown): MappedDatabaseError | null {
  switch (pgErrorCode(error)) {
    case '23505':
      return {
        status: 409,
        code: 'DUPLICATE_ENTRY',
        key: 'errors.db.duplicateEntry',
        args: { path: uniqueViolationColumn(error) ?? 'value' }, // the value is never returned
      }
    case '23503':
      return { status: 409, code: 'FOREIGN_KEY_CONFLICT', key: 'errors.db.foreignKeyConflict' }
    case '23502':
    case '23514':
    case '22001':
    case '22P02':
      return { status: 400, code: 'VALIDATION_ERROR', key: 'errors.validation.invalidFieldValue' }
    default:
      return null
  }
}
