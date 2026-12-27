import type { CartView, OrderDetail, OrderSummaryView } from '../../application'
import type { OrderStatus } from '../../domain'

type ImageUrl = (key: string) => string
const iso = (date: Date | null) => date?.toISOString() ?? null
const STEP: Record<OrderStatus, string> = {
  pending_payment: 'registered',
  preparing: 'confirmed',
  shipped: 'shipped',
  delivered: 'delivered',
  cancelled: 'cancelled',
}
export class OrdersPresenter {
  static cart(cart: CartView, imageUrl: ImageUrl) {
    return {
      items: cart.items.map((item) => ({
        productId: item.productId,
        slug: item.slug,
        name: item.name,
        imageUrl: item.imageKey ? imageUrl(item.imageKey) : null,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
        available: item.available,
        inStock: item.inStock,
        availableQuantity: item.availableQuantity,
      })),
      itemsTotal: cart.itemsTotal,
      itemCount: cart.itemCount,
    }
  }
  static summary(order: OrderSummaryView, imageUrl: ImageUrl) {
    return {
      id: order.id,
      code: order.code,
      number: order.number,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      total: order.total,
      itemCount: order.itemCount,
      imageUrl: order.imageKey ? imageUrl(order.imageKey) : null,
      recipientName: order.recipientName,
      createdAt: order.createdAt.toISOString(),
    }
  }
  static detail(detail: OrderDetail, imageUrl: ImageUrl) {
    const o = detail.order
    return {
      id: o.id,
      code: detail.code,
      number: o.number,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      address: o.address,
      items: detail.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.name,
        sku: item.sku,
        imageUrl: item.imageKey ? imageUrl(item.imageKey) : null,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
      itemsTotal: o.itemsTotal,
      discountTotal: o.discountTotal,
      couponCode: o.couponCode,
      shippingFee: o.shippingFee,
      total: o.total,
      note: o.note,
      expiresAt: iso(o.expiresAt),
      paidAt: iso(o.paidAt),
      shippedAt: iso(o.shippedAt),
      deliveredAt: iso(o.deliveredAt),
      cancelledAt: iso(o.cancelledAt),
      cancelReason: o.cancelReason,
      shipment: detail.shipment
        ? { ...detail.shipment, shippedAt: detail.shipment.shippedAt.toISOString() }
        : null,
      timeline: detail.history.map((entry) => ({
        step: STEP[entry.status],
        at: entry.createdAt.toISOString(),
      })),
      canCancel: detail.canCancel,
      canPay: detail.canPay,
      createdAt: o.createdAt.toISOString(),
    }
  }
  static adminDetail(
    detail: OrderDetail,
    imageUrl: ImageUrl,
    options: { showCommission: boolean },
  ) {
    return {
      ...OrdersPresenter.detail(detail, imageUrl),
      userId: detail.order.userId,
      ...(options.showCommission
        ? {
            commissionRateBp: detail.order.commissionRateBp,
            commissionAmount: detail.order.commissionAmount,
          }
        : {}),
      history: detail.history.map((entry) => ({
        status: entry.status,
        note: entry.note,
        actorId: entry.actorId,
        at: entry.createdAt.toISOString(),
      })),
    }
  }
}
