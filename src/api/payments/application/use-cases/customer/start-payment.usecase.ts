import {
  GatewayUnavailableError,
  type ITransactionRepository,
  OrderNotPayableError,
  PaymentTransaction,
} from '../../../domain'
import type { IStartPayment } from '../../interfaces'
import type { IOrderService, IPaymentGateway, IPaymentsSettings } from '../../ports'

const REUSE_MINUTES = 10
export default class StartPaymentUseCase implements IStartPayment {
  constructor(
    private readonly orders: IOrderService,
    private readonly transactions: ITransactionRepository,
    private readonly gateway: IPaymentGateway,
    private readonly settings: IPaymentsSettings,
  ) {}
  async execute(userId: string, orderId: string) {
    const order = await this.orders.getForPayment(orderId, userId)
    if (!order.payable) throw new OrderNotPayableError()
    const now = new Date()
    const open = await this.transactions.findOpenForOrder(
      orderId,
      new Date(now.getTime() - REUSE_MINUTES * 60_000),
    )
    if (open && open.amount === order.total)
      return { transactionId: open.id, redirectUrl: open.redirectUrl, reused: true }
    let requested: Awaited<ReturnType<IPaymentGateway['request']>>
    try {
      requested = await this.gateway.request({
        amount: order.total,
        orderCode: order.code,
        description: `Order ${order.code}`,
        callbackUrl: this.settings.callbackUrl(),
      })
    } catch {
      throw new GatewayUnavailableError()
    }
    const transaction = PaymentTransaction.create(
      {
        orderId,
        userId,
        amount: order.total,
        gateway: this.gateway.name,
        authority: requested.authority,
        redirectUrl: requested.redirectUrl,
      },
      now,
    )
    await this.transactions.save(transaction)
    return { transactionId: transaction.id, redirectUrl: transaction.redirectUrl, reused: false }
  }
}
