import { ConflictError, ValidationError } from '@common/errors/app-error'

export class InvalidRangeError extends ValidationError {
  constructor() {
    super({ message: 'errors.dashboard.invalidRange', code: 'DASHBOARD_INVALID_RANGE' })
  }
}

export class ExportTooLargeError extends ConflictError {
  constructor() {
    super({ message: 'errors.dashboard.exportTooLarge', code: 'DASHBOARD_EXPORT_TOO_LARGE' })
  }
}
