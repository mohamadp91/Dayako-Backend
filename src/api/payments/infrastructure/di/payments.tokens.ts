import { createToken } from '@common/di'

import type { IOrderService, IPaymentGateway, IPaymentsSettings } from '../../application'
import type { ISettlementRepository, ITransactionRepository } from '../../domain'
export const TRANSACTION_REPOSITORY = createToken<ITransactionRepository>(
  'PAYMENTS_TRANSACTION_REPOSITORY',
)
export const SETTLEMENT_REPOSITORY = createToken<ISettlementRepository>(
  'PAYMENTS_SETTLEMENT_REPOSITORY',
)
export const PAYMENT_GATEWAY = createToken<IPaymentGateway>('PAYMENTS_GATEWAY')
export const ORDER_SERVICE = createToken<IOrderService>('PAYMENTS_ORDER_SERVICE')
export const PAYMENTS_SETTINGS = createToken<IPaymentsSettings>('PAYMENTS_SETTINGS')
