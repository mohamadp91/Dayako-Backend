import { ConflictError, NotFoundError } from '@common/errors/app-error'

export class RequestNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.requests.notFound', code: 'REQUESTS_NOT_FOUND' })
  }
}

export class RequestLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.requests.limit', code: 'REQUESTS_LIMIT' })
  }
}

export class RequestClosedError extends ConflictError {
  constructor() {
    super({ message: 'errors.requests.closed', code: 'REQUESTS_CLOSED' })
  }
}

export class InvalidRequestTransitionError extends ConflictError {
  constructor() {
    super({ message: 'errors.requests.invalidTransition', code: 'REQUESTS_INVALID_TRANSITION' })
  }
}

export class RequestProductExistsError extends ConflictError {
  constructor() {
    super({ message: 'errors.requests.productExists', code: 'REQUESTS_PRODUCT_EXISTS' })
  }
}

export class TooManyRepliesError extends ConflictError {
  constructor() {
    super({ message: 'errors.requests.tooManyReplies', code: 'REQUESTS_TOO_MANY_REPLIES' })
  }
}
