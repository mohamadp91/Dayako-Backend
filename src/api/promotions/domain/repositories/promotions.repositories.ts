import type { Coupon, TimedDiscount } from '../entities'
import type {
  ActiveDiscount,
  CouponFilter,
  CouponListItem,
  CouponUsage,
  DiscountFilter,
  DiscountPlanItem,
  Paged,
  RedeemInput,
  RedeemResult,
  RedemptionProps,
} from '../value-objects'
export interface ICouponRepository {
  save(coupon: Coupon): Promise<void>
  findById(id: string): Promise<Coupon | null>
  findByCode(code: string): Promise<Coupon | null>
  getView(id: string): Promise<CouponListItem | null>
  list(
    filter: CouponFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<CouponListItem>>
  usage(couponId: string, userId: string): Promise<CouponUsage>
  delete(id: string): Promise<boolean>
}
export interface IRedemptionRepository {
  redeem(input: RedeemInput): Promise<RedeemResult>
  release(orderId: string): Promise<void>
  list(
    couponId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<RedemptionProps>>
}
export interface ITimedDiscountRepository {
  create(discount: TimedDiscount): Promise<void>
  update(discount: TimedDiscount): Promise<boolean>
  findById(id: string): Promise<TimedDiscount | null>
  list(
    filter: DiscountFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<TimedDiscount>>
  listActive(): Promise<ActiveDiscount[]>
  delete(id: string): Promise<boolean>
  hasOverlap(
    productIds: string[],
    startsAt: Date,
    endsAt: Date,
    exceptId?: string,
  ): Promise<boolean>
  findDueToStart(now: Date, limit: number): Promise<TimedDiscount[]>
  findUnapplied(limit: number): Promise<TimedDiscount[]>
  findDueToEnd(now: Date, limit: number): Promise<TimedDiscount[]>
  claimStart(id: string, plan: DiscountPlanItem[], now: Date): Promise<boolean>
  markApplied(id: string, now: Date): Promise<void>
  markEnded(id: string, now: Date): Promise<boolean>
  markCancelled(id: string, now: Date): Promise<boolean>
}
