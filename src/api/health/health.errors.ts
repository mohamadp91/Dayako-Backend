import { AppError } from '@common/errors'

export class HealthNotReadyError extends AppError {
  constructor() {
    super({ message: 'errors.health.notReady', code: 'HEALTH_NOT_READY', status: 503 })
  }
}
