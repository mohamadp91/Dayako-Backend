import { Module } from '@nestjs/common'

import { OrdersModule } from '@api/orders/orders.module'
import { DatabaseModule } from '@common/db'
import { APP_CONFIG, CONFIG_PROVIDER } from '@common/di'

import { GET_COMMISSION_REPORT, GET_PAYMENT_STATS } from './application'
import {
  ConfigPaymentsSettings,
  createPaymentGateway,
  ORDER_SERVICE,
  OrdersServiceAdapter,
  PAYMENT_GATEWAY,
  PAYMENTS_SETTINGS,
  PaymentsUseCaseProviders,
  SETTLEMENT_REPOSITORY,
  SettlementRepository,
  TRANSACTION_REPOSITORY,
  TransactionRepository,
} from './infrastructure'
import { AdminPaymentsController, PaymentReconcileJob, PaymentsController } from './presentation'
@Module({
  imports: [DatabaseModule, OrdersModule],
  controllers: [PaymentsController, AdminPaymentsController],
  providers: [
    { provide: TRANSACTION_REPOSITORY, useClass: TransactionRepository },
    { provide: SETTLEMENT_REPOSITORY, useClass: SettlementRepository },
    { provide: ORDER_SERVICE, useClass: OrdersServiceAdapter },
    { provide: PAYMENTS_SETTINGS, useClass: ConfigPaymentsSettings },
    {
      provide: PAYMENT_GATEWAY,
      inject: [APP_CONFIG, CONFIG_PROVIDER],
      useFactory: createPaymentGateway,
    },
    ...PaymentsUseCaseProviders,
    PaymentReconcileJob,
  ],
  exports: [GET_COMMISSION_REPORT, GET_PAYMENT_STATS],
})
export class PaymentsModule {}
