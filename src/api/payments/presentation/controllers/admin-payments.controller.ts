import { Body, Controller, Get, HttpStatus, Inject, Param, Post, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser, Staff } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CREATE_SETTLEMENT,
  GET_COMMISSION_REPORT,
  GET_SETTLEMENT,
  type ICreateSettlement,
  type IGetCommissionReport,
  type IGetSettlement,
  type IListSettlements,
  type IListTransactions,
  type IPaySettlement,
  type IPreviewSettlement,
  type IRefundTransaction,
  LIST_SETTLEMENTS,
  LIST_TRANSACTIONS,
  PAY_SETTLEMENT,
  PREVIEW_SETTLEMENT,
  REFUND_TRANSACTION,
} from '../../application'
import {
  type CreateSettlementBody,
  CreateSettlementSchema,
  IdParamSchema,
  type ListSettlementsQuery,
  ListSettlementsQuerySchema,
  type ListTransactionsQuery,
  ListTransactionsQuerySchema,
  type PaySettlementBody,
  PaySettlementSchema,
  type RangeQuery,
  RangeQuerySchema,
  type RefundBody,
  RefundSchema,
} from '../dto'
import { PaymentsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema),
  listTransactionsPipe = new ZodValidationPipe(ListTransactionsQuerySchema),
  refundPipe = new ZodValidationPipe(RefundSchema),
  rangePipe = new ZodValidationPipe(RangeQuerySchema),
  createSettlementPipe = new ZodValidationPipe(CreateSettlementSchema),
  listSettlementsPipe = new ZodValidationPipe(ListSettlementsQuerySchema),
  paySettlementPipe = new ZodValidationPipe(PaySettlementSchema)
@Controller('admin/payments')
@Throttle(ADMIN_THROTTLE)
export default class AdminPaymentsController {
  constructor(
    @Inject(LIST_TRANSACTIONS) private readonly listTransactions: IListTransactions,
    @Inject(REFUND_TRANSACTION) private readonly refundTransaction: IRefundTransaction,
    @Inject(GET_COMMISSION_REPORT) private readonly commissionReport: IGetCommissionReport,
    @Inject(PREVIEW_SETTLEMENT) private readonly previewSettlement: IPreviewSettlement,
    @Inject(CREATE_SETTLEMENT) private readonly createSettlement: ICreateSettlement,
    @Inject(LIST_SETTLEMENTS) private readonly listSettlements: IListSettlements,
    @Inject(GET_SETTLEMENT) private readonly getSettlement: IGetSettlement,
    @Inject(PAY_SETTLEMENT) private readonly paySettlement: IPaySettlement,
  ) {}
  @Get('transactions')
  @Staff('support')
  async listTransactionsController(@Query(listTransactionsPipe) query: ListTransactionsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listTransactions.execute(filter, { page, pageSize })
    return ok('PAYMENTS_TRANSACTION_LIST_SUCCESS', 'common.payments.transactionListSuccess', {
      items: result.items.map(PaymentsPresenter.transaction),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Post('transactions/:id/refund')
  @AdminOnly()
  async refundController(@Param('id', idPipe) id: string, @Body(refundPipe) body: RefundBody) {
    return ok(
      'PAYMENTS_TRANSACTION_REFUND_SUCCESS',
      'common.payments.transactionRefundSuccess',
      PaymentsPresenter.transaction(await this.refundTransaction.execute(id, body.note)),
    )
  }
  @Get('commission-report')
  @AdminOnly()
  async reportController(@Query(rangePipe) query: RangeQuery) {
    return ok(
      'PAYMENTS_COMMISSION_REPORT_SUCCESS',
      'common.payments.commissionReportSuccess',
      await this.commissionReport.execute(query),
    )
  }
  @Get('settlements/preview')
  @AdminOnly()
  async previewController(@Query(rangePipe) query: RangeQuery) {
    const result = await this.previewSettlement.execute(query)
    return ok('PAYMENTS_SETTLEMENT_PREVIEW_SUCCESS', 'common.payments.settlementPreviewSuccess', {
      fromAt: result.fromAt.toISOString(),
      toAt: result.toAt.toISOString(),
      totals: PaymentsPresenter.totals(result.totals),
      orders: result.orders.map(PaymentsPresenter.settlementOrder),
    })
  }
  @Get('settlements')
  @AdminOnly()
  async listSettlementsController(@Query(listSettlementsPipe) query: ListSettlementsQuery) {
    const result = await this.listSettlements.execute(query)
    return ok('PAYMENTS_SETTLEMENT_LIST_SUCCESS', 'common.payments.settlementListSuccess', {
      items: result.items.map(PaymentsPresenter.settlement),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Get('settlements/:id')
  @AdminOnly()
  async getSettlementController(@Param('id', idPipe) id: string) {
    const detail = await this.getSettlement.execute(id)
    return ok('PAYMENTS_SETTLEMENT_SUCCESS', 'common.payments.settlementSuccess', {
      ...PaymentsPresenter.settlement(detail.settlement),
      orders: detail.orders.map(PaymentsPresenter.settlementOrder),
    })
  }
  @Post('settlements')
  @AdminOnly()
  async createSettlementController(
    @Body(createSettlementPipe) body: CreateSettlementBody,
    @ReqUser() actor: AuthUser,
  ) {
    const detail = await this.createSettlement.execute({
      from: body.from,
      to: body.to,
      note: body.note ?? null,
      createdBy: actor.id,
    })
    return ok(
      'PAYMENTS_SETTLEMENT_CREATE_SUCCESS',
      'common.payments.settlementCreateSuccess',
      {
        ...PaymentsPresenter.settlement(detail.settlement),
        orders: detail.orders.map(PaymentsPresenter.settlementOrder),
      },
      { status: HttpStatus.CREATED },
    )
  }
  @Post('settlements/:id/pay')
  @AdminOnly()
  async paySettlementController(
    @Param('id', idPipe) id: string,
    @Body(paySettlementPipe) body: PaySettlementBody,
  ) {
    const detail = await this.paySettlement.execute(id, body.reference)
    return ok('PAYMENTS_SETTLEMENT_PAY_SUCCESS', 'common.payments.settlementPaySuccess', {
      ...PaymentsPresenter.settlement(detail.settlement),
      orders: detail.orders.map(PaymentsPresenter.settlementOrder),
    })
  }
}
