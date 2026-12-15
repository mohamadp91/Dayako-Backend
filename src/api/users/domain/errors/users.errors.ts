import { ConflictError, ForbiddenError, NotFoundError } from '@common/errors/app-error'

export class UserNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.users.notFound', code: 'USERS_USER_NOT_FOUND' })
  }
}

export class AddressNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.users.addressNotFound', code: 'USERS_ADDRESS_NOT_FOUND' })
  }
}

export class AddressLimitReachedError extends ConflictError {
  constructor() {
    super({ message: 'errors.users.addressLimitReached', code: 'USERS_ADDRESS_LIMIT_REACHED' })
  }
}

export class UserBlockedError extends ForbiddenError {
  constructor() {
    super({ message: 'errors.users.blocked', code: 'USERS_USER_BLOCKED' })
  }
}

export class CannotModifySelfError extends ForbiddenError {
  constructor() {
    super({ message: 'errors.users.cannotModifySelf', code: 'USERS_CANNOT_MODIFY_SELF' })
  }
}
