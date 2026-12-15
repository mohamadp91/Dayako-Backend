import { AppError, ConflictError, UnAuthorizedError } from '@common/errors/app-error'

export class SessionUnauthorizedError extends UnAuthorizedError {
  constructor() {
    super({ message: 'errors.session.unauthorized', code: 'SESSION_UNAUTHORIZED' })
  }
}

export class InvalidOtpError extends UnAuthorizedError {
  constructor() {
    super({ message: 'errors.session.invalidOtp', code: 'SESSION_INVALID_OTP' })
  }
}

export class InvalidRefreshTokenError extends UnAuthorizedError {
  constructor() {
    super({ message: 'errors.session.invalidRefreshToken', code: 'SESSION_INVALID_REFRESH' })
  }
}

export class CsrfInvalidError extends AppError {
  constructor() {
    super({ message: 'errors.session.csrfInvalid', code: 'SESSION_CSRF_INVALID', status: 403 })
  }
}

export class RefreshInProgressError extends ConflictError {
  constructor() {
    super({ message: 'errors.session.refreshInProgress', code: 'SESSION_REFRESH_IN_PROGRESS' })
  }
}

export class OtpCooldownError extends AppError {
  constructor(seconds: number) {
    super({
      message: 'errors.session.otpCooldown',
      code: 'SESSION_OTP_COOLDOWN',
      status: 429,
      details: { seconds },
    })
  }
}

export class OtpRateLimitedError extends AppError {
  constructor() {
    super({
      message: 'errors.session.otpRateLimited',
      code: 'SESSION_OTP_RATE_LIMITED',
      status: 429,
    })
  }
}

export class SmsUnavailableError extends AppError {
  constructor(cause?: unknown) {
    super({
      message: 'errors.session.smsUnavailable',
      code: 'SESSION_SMS_UNAVAILABLE',
      status: 503,
      cause,
    })
  }
}
