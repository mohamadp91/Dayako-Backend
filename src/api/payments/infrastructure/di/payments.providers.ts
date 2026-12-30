import type { Provider } from '@nestjs/common'

import { provideClass } from '@common/di'

import {
  COMPLETE_PAYMENT,
  CompletePaymentUseCase,
  CREATE_SETTLEMENT,
  CreateSettlementUseCase,
  GET_COMMISSION_REPORT,
  GET_PAYMENT_STATS,
  GET_SETTLEMENT,
  GetCommissionReportUseCase,
  GetPaymentStatsUseCase,
  GetSettlementUseCase,
  LIST_SETTLEMENTS,
  LIST_TRANSACTIONS,
  ListSettlementsUseCase,
  ListTransactionsUseCase,
  PAY_SETTLEMENT,
  PAYMENT_PROCESSOR,
  PaymentProcessor,
  PaySettlementUseCase,
  PREVIEW_SETTLEMENT,
  PreviewSettlementUseCase,
  RECONCILE_PAYMENTS,
  REFUND_TRANSACTION,
  ReconcilePaymentsUseCase,
  RefundTransactionUseCase,
  START_PAYMENT,
  StartPaymentUseCase,
} from '../../application'
import {
  ORDER_SERVICE,
  PAYMENT_GATEWAY,
  PAYMENTS_SETTINGS,
  SETTLEMENT_REPOSITORY,
  TRANSACTION_REPOSITORY,
} from './payments.tokens'
export const PaymentsUseCaseProviders: Provider[] = [
  provideClass(PAYMENT_PROCESSOR, PaymentProcessor, [
    TRANSACTION_REPOSITORY,
    PAYMENT_GATEWAY,
    ORDER_SERVICE,
  ]),
  provideClass(START_PAYMENT, StartPaymentUseCase, [
    ORDER_SERVICE,
    TRANSACTION_REPOSITORY,
    PAYMENT_GATEWAY,
    PAYMENTS_SETTINGS,
  ]),
  provideClass(COMPLETE_PAYMENT, CompletePaymentUseCase, [
    TRANSACTION_REPOSITORY,
    PAYMENT_PROCESSOR,
    ORDER_SERVICE,
  ]),
  provideClass(RECONCILE_PAYMENTS, ReconcilePaymentsUseCase, [
    TRANSACTION_REPOSITORY,
    PAYMENT_PROCESSOR,
  ]),
  provideClass(LIST_TRANSACTIONS, ListTransactionsUseCase, [TRANSACTION_REPOSITORY]),
  provideClass(REFUND_TRANSACTION, RefundTransactionUseCase, [TRANSACTION_REPOSITORY]),
  provideClass(GET_COMMISSION_REPORT, GetCommissionReportUseCase, [ORDER_SERVICE]),
  provideClass(GET_PAYMENT_STATS, GetPaymentStatsUseCase, [TRANSACTION_REPOSITORY]),
  provideClass(PREVIEW_SETTLEMENT, PreviewSettlementUseCase, [
    ORDER_SERVICE,
    SETTLEMENT_REPOSITORY,
  ]),
  provideClass(CREATE_SETTLEMENT, CreateSettlementUseCase, [ORDER_SERVICE, SETTLEMENT_REPOSITORY]),
  provideClass(LIST_SETTLEMENTS, ListSettlementsUseCase, [SETTLEMENT_REPOSITORY]),
  provideClass(GET_SETTLEMENT, GetSettlementUseCase, [SETTLEMENT_REPOSITORY]),
  provideClass(PAY_SETTLEMENT, PaySettlementUseCase, [SETTLEMENT_REPOSITORY]),
]
