import type {
  ActiveDiscount,
  CouponListItem,
  RedemptionProps,
  TimedDiscountProps,
} from '../../domain'

const iso = (date: Date | null) => date?.toISOString() ?? null
export class PromotionsPresenter {
  static coupon(c: CouponListItem) {
    return {
      id: c.id,
      code: c.code,
      title: c.title,
      type: c.type,
      value: c.value,
      maxDiscount: c.maxDiscount,
      minOrderTotal: c.minOrderTotal,
      startsAt: iso(c.startsAt),
      endsAt: iso(c.endsAt),
      usageLimit: c.usageLimit,
      perUserLimit: c.perUserLimit,
      isActive: c.isActive,
      usedCount: c.usedCount,
      createdAt: c.createdAt.toISOString(),
    }
  }
  static redemption(r: RedemptionProps) {
    return {
      id: r.id,
      userId: r.userId,
      orderId: r.orderId,
      discountAmount: r.discountAmount,
      createdAt: r.createdAt.toISOString(),
      releasedAt: iso(r.releasedAt),
    }
  }
  static discount(d: TimedDiscountProps) {
    return {
      id: d.id,
      title: d.title,
      percent: d.percent,
      productIds: d.productIds,
      startsAt: d.startsAt.toISOString(),
      endsAt: d.endsAt.toISOString(),
      state: d.state,
      plan: d.plan,
      appliedAt: iso(d.appliedAt),
      createdAt: d.createdAt.toISOString(),
    }
  }
  static activeDiscount(d: ActiveDiscount) {
    return { id: d.id, title: d.title, percent: d.percent, endsAt: d.endsAt.toISOString() }
  }
}
