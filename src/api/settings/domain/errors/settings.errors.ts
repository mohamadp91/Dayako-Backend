import { ConflictError, NotFoundError, ValidationError } from '@common/errors/app-error'

export class InvalidSettingError extends ValidationError {
  constructor(key: string) {
    super({
      message: 'errors.settings.invalidValue',
      code: 'SETTINGS_INVALID_VALUE',
      details: { key },
    })
  }
}
export class UnknownSettingError extends ValidationError {
  constructor(key: string) {
    super({ message: 'errors.settings.unknownKey', code: 'SETTINGS_UNKNOWN_KEY', details: { key } })
  }
}
export class IntegrationNotFoundError extends NotFoundError {
  constructor() {
    super({
      message: 'errors.settings.integrationNotFound',
      code: 'SETTINGS_INTEGRATION_NOT_FOUND',
    })
  }
}
export class IntegrationNotTestableError extends ConflictError {
  constructor() {
    super({
      message: 'errors.settings.integrationNotTestable',
      code: 'SETTINGS_INTEGRATION_NOT_TESTABLE',
    })
  }
}
export class MobileRequiredError extends ValidationError {
  constructor() {
    super({ message: 'errors.settings.mobileRequired', code: 'SETTINGS_MOBILE_REQUIRED' })
  }
}
