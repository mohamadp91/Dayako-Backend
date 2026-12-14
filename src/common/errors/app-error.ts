export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 413 | 422 | 429 | 500 | 502 | 503 | 504

export interface AppErrorInput {
  message: string
  code: string
  status?: ErrorStatus
  details?: Record<string, unknown>
  isOperational?: boolean
  cause?: unknown
}

export class AppError extends Error {
  readonly code: string
  readonly status: ErrorStatus
  readonly details?: Record<string, unknown>
  readonly isOperational: boolean

  constructor(input: AppErrorInput) {
    super(input.message, { cause: input.cause })
    this.name = new.target.name
    this.code = input.code
    this.status = input.status ?? 500
    this.details = input.details
    this.isOperational = input.isOperational ?? true
  }
}

type BaseInput = Partial<Pick<AppErrorInput, 'message' | 'code' | 'details' | 'cause'>>

export class ValidationError extends AppError {
  constructor(input: BaseInput = {}) {
    super({
      message: 'errors.validation.invalidInput',
      code: 'VALIDATION_ERROR',
      ...input,
      status: 400,
    })
  }
}

export class UnAuthorizedError extends AppError {
  constructor(input: BaseInput = {}) {
    super({ message: 'errors.unauthorized', code: 'UNAUTHORIZED', ...input, status: 401 })
  }
}

export class ForbiddenError extends AppError {
  constructor(input: BaseInput = {}) {
    super({ message: 'errors.forbidden', code: 'FORBIDDEN', ...input, status: 403 })
  }
}

export class NotFoundError extends AppError {
  constructor(input: BaseInput = {}) {
    super({ message: 'errors.notFound', code: 'NOT_FOUND', ...input, status: 404 })
  }
}

export class ConflictError extends AppError {
  constructor(input: BaseInput = {}) {
    super({ message: 'errors.conflict', code: 'CONFLICT', ...input, status: 409 })
  }
}

export class NonOperationalError extends AppError {
  constructor(input: BaseInput = {}) {
    super({
      message: 'errors.internalServerError',
      code: 'INTERNAL_SERVER_ERROR',
      ...input,
      status: 500,
      isOperational: false,
    })
  }
}
