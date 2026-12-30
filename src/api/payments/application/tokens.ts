import { createToken } from '@common/di'

import type * as I from './interfaces'
import type { IPaymentProcessor } from './payment-processor'
export const PAYMENT_PROCESSOR = createToken<IPaymentProcessor>('PAYMENT_PROCESSOR')
export const START_PAYMENT = createToken<I.IStartPayment>('START_PAYMENT')
export const COMPLETE_PAYMENT = createToken<I.ICompletePayment>('COMPLETE_PAYMENT')
export const RECONCILE_PAYMENTS = createToken<I.IReconcilePayments>('RECONCILE_PAYMENTS')
export const LIST_TRANSACTIONS = createToken<I.IListTransactions>('LIST_TRANSACTIONS')
export const REFUND_TRANSACTION = createToken<I.IRefundTransaction>('REFUND_TRANSACTION')
export const GET_COMMISSION_REPORT = createToken<I.IGetCommissionReport>('GET_COMMISSION_REPORT')
export const PREVIEW_SETTLEMENT = createToken<I.IPreviewSettlement>('PREVIEW_SETTLEMENT')
export const CREATE_SETTLEMENT = createToken<I.ICreateSettlement>('CREATE_SETTLEMENT')
export const LIST_SETTLEMENTS = createToken<I.IListSettlements>('LIST_SETTLEMENTS')
export const GET_SETTLEMENT = createToken<I.IGetSettlement>('GET_SETTLEMENT')
export const PAY_SETTLEMENT = createToken<I.IPaySettlement>('PAY_SETTLEMENT')
export const GET_PAYMENT_STATS = createToken<I.IGetPaymentStats>('GET_PAYMENT_STATS')
