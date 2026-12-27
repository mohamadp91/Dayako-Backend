import { ConflictError, NotFoundError } from '@common/errors/app-error'
export class OrderNotPayableError extends ConflictError {
  constructor() {
    super({ message: 'errors.payments.orderNotPayable', code: 'PAYMENTS_ORDER_NOT_PAYABLE' })
  }
}
export class GatewayUnavailableError extends ConflictError {
  constructor() {
    super({ message: 'errors.payments.gatewayUnavailable', code: 'PAYMENTS_GATEWAY_UNAVAILABLE' })
  }
}
export class TransactionNotFoundError extends NotFoundError {
  constructor() {
    super({
      message: 'errors.payments.transactionNotFound',
      code: 'PAYMENTS_TRANSACTION_NOT_FOUND',
    })
  }
}
export class NotRefundableError extends ConflictError {
  constructor() {
    super({ message: 'errors.payments.notRefundable', code: 'PAYMENTS_NOT_REFUNDABLE' })
  }
}
export class SettlementNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.payments.settlementNotFound', code: 'PAYMENTS_SETTLEMENT_NOT_FOUND' })
  }
}
export class NothingToSettleError extends ConflictError {
  constructor() {
    super({ message: 'errors.payments.nothingToSettle', code: 'PAYMENTS_NOTHING_TO_SETTLE' })
  }
}
export class SettlementAlreadyPaidError extends ConflictError {
  constructor() {
    super({
      message: 'errors.payments.settlementAlreadyPaid',
      code: 'PAYMENTS_SETTLEMENT_ALREADY_PAID',
    })
  }
}
