import type {
  ActiveDiscount,
  CouponFilter,
  CouponInput,
  CouponListItem,
  CouponPatch,
  CouponQuote,
  DiscountFilter,
  Paged,
  RedemptionProps,
  TimedDiscountInput,
  TimedDiscountPatch,
  TimedDiscountProps,
} from '../../domain'

type Paging = { page: number; pageSize: number }
export interface IListCoupons {
  execute(filter: CouponFilter, paging: Paging): Promise<Paged<CouponListItem>>
}
export interface IGetCoupon {
  execute(id: string): Promise<CouponListItem>
}
export interface ICreateCoupon {
  execute(command: CouponInput): Promise<CouponListItem>
}
export interface IUpdateCoupon {
  execute(id: string, command: CouponPatch): Promise<CouponListItem>
}
export interface IDeleteCoupon {
  execute(id: string): Promise<void>
}
export interface IListRedemptions {
  execute(couponId: string, paging: Paging): Promise<Paged<RedemptionProps>>
}
export interface IListDiscounts {
  execute(filter: DiscountFilter, paging: Paging): Promise<Paged<TimedDiscountProps>>
}
export interface IGetDiscount {
  execute(id: string): Promise<TimedDiscountProps>
}
export interface ICreateDiscount {
  execute(command: TimedDiscountInput): Promise<TimedDiscountProps>
}
export interface IUpdateDiscount {
  execute(id: string, command: TimedDiscountPatch): Promise<TimedDiscountProps>
}
export interface ICancelDiscount {
  execute(id: string): Promise<TimedDiscountProps>
}
export interface IDeleteDiscount {
  execute(id: string): Promise<void>
}
export interface IListActiveDiscounts {
  execute(): Promise<ActiveDiscount[]>
}
export interface IQuoteCoupon {
  execute(input: { code: string; userId: string; itemsTotal: number }): Promise<CouponQuote>
}
export interface IRedeemCoupon {
  execute(input: {
    couponId: string
    userId: string
    orderId: string
    itemsTotal: number
    discount: number
  }): Promise<void>
}
export interface IReleaseCoupon {
  execute(orderId: string): Promise<void>
}
export interface IRunDiscountSchedule {
  execute(now?: Date): Promise<{ started: number; ended: number }>
}
