import type {
  SettlementOrder,
  SettlementProps,
  SettlementTotals,
  TransactionProps,
} from '../../domain'

const iso = (date: Date | null) => date?.toISOString() ?? null
export class PaymentsPresenter {
  static transaction(t: TransactionProps) {
    return {
      id: t.id,
      orderId: t.orderId,
      amount: t.amount,
      status: t.status,
      gateway: t.gateway,
      authority: t.authority,
      refId: t.refId,
      cardPan: t.cardPan,
      failReason: t.failReason,
      refundRequired: t.refundRequired,
      refundedAt: iso(t.refundedAt),
      refundNote: t.refundNote,
      verifiedAt: iso(t.verifiedAt),
      createdAt: t.createdAt.toISOString(),
    }
  }
  static settlement(s: SettlementProps) {
    return {
      id: s.id,
      number: s.number,
      fromAt: s.fromAt.toISOString(),
      toAt: s.toAt.toISOString(),
      orderCount: s.orderCount,
      goodsTotal: s.goodsTotal,
      commissionTotal: s.commissionTotal,
      onlineCollected: s.onlineCollected,
      codCollected: s.codCollected,
      netDue: s.netDue,
      note: s.note,
      paidAt: iso(s.paidAt),
      payoutReference: s.payoutReference,
      createdAt: s.createdAt.toISOString(),
    }
  }
  static settlementOrder(o: SettlementOrder) {
    return {
      orderId: o.orderId,
      orderNumber: o.orderNumber,
      method: o.method,
      goods: o.goods,
      shippingFee: o.shippingFee,
      commission: o.commission,
    }
  }
  static totals(t: SettlementTotals) {
    return { ...t }
  }
}
