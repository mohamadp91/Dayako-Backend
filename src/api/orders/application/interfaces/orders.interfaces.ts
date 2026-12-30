import type {
  CommissionOrder,
  CommissionQuery,
  DeliveredItem,
  ExportOrderRow,
  OrderFilter,
  OrderPaymentInfo,
  OrderStatus,
  Paged,
  PaymentMethod,
  PaymentOutcome,
  TopSeller,
} from '../../domain'
import type { CartView } from '../cart-view'
import type { OrderDetail, OrderSummaryView } from '../order-detail'

export interface IGetCart {
  execute(userId: string): Promise<CartView>
}
export interface IAddCartItem {
  execute(userId: string, productId: string, quantity: number): Promise<CartView>
}
export interface ISetCartItem {
  execute(userId: string, productId: string, quantity: number): Promise<CartView>
}
export interface IRemoveCartItem {
  execute(userId: string, productId: string): Promise<CartView>
}
export interface IClearCart {
  execute(userId: string): Promise<void>
}
export interface PlaceOrderCommand {
  idempotencyKey: string
  addressId: string
  paymentMethod: PaymentMethod
  note?: string | null
  couponCode?: string | null
}
export interface IPlaceOrder {
  execute(
    userId: string,
    command: PlaceOrderCommand,
  ): Promise<{ detail: OrderDetail; created: boolean }>
}
export interface IListMyOrders {
  execute(
    userId: string,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<OrderSummaryView>>
}
export interface IGetMyOrder {
  execute(userId: string, id: string): Promise<OrderDetail>
}
export interface ICancelMyOrder {
  execute(userId: string, id: string): Promise<OrderDetail>
}
export interface IListAdminOrders {
  execute(
    filter: OrderFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<OrderSummaryView>>
}
export interface IGetAdminOrder {
  execute(id: string): Promise<OrderDetail>
}
export interface IShipOrder {
  execute(
    id: string,
    actorId: string,
    command: { courierId: string; trackingCode: string },
  ): Promise<OrderDetail>
}
export interface IDeliverOrder {
  execute(id: string, actorId: string): Promise<OrderDetail>
}
export interface ICancelOrder {
  execute(id: string, actorId: string, reason: string): Promise<OrderDetail>
}
export interface IExpireUnpaidOrders {
  execute(now?: Date): Promise<{ expired: number }>
}
export interface IGetOrderForPayment {
  execute(orderId: string, userId: string): Promise<OrderPaymentInfo>
}
export interface IMarkOrderPaid {
  execute(orderId: string): Promise<PaymentOutcome>
}
export interface IMarkOrderPaymentFailed {
  execute(orderId: string): Promise<void>
}
export interface CouponPreview {
  code: string
  discount: number
  itemsTotal: number
  itemsTotalAfterDiscount: number
}
export interface IPreviewCoupon {
  execute(userId: string, code: string): Promise<CouponPreview>
}
export interface DeliveredItemView extends DeliveredItem {
  /** The number shown to people, for example DK-24081. */
  code: string
}
/** For the reviews feature. */
export interface IFindDeliveredItem {
  execute(userId: string, orderItemId: string): Promise<DeliveredItemView | null>
}
export interface IListDeliveredItems {
  execute(userId: string, limit: number): Promise<DeliveredItemView[]>
}
export interface IRefreshBestSellers {
  execute(now?: Date): Promise<{ products: number }>
}
export interface IListCommissionOrders {
  execute(query: CommissionQuery): Promise<CommissionOrder[]>
}
export interface OrderStatsView {
  byStatus: Record<OrderStatus, number>
  toShip: number
  topProducts: TopSeller[]
}
export interface IGetOrderStats {
  execute(range: { from: Date; to: Date }): Promise<OrderStatsView>
}
export interface ExportOrderRowView extends ExportOrderRow {
  code: string
}
export interface IExportOrderRows {
  execute(range: { from: Date; to: Date }, limit: number): Promise<ExportOrderRowView[]>
}

/** For the dashboard. */
export interface IGetOrderStats {
  execute(range: { from: Date; to: Date }): Promise<OrderStatsView>
}

/** For the dashboard. */
export interface IExportOrderRows {
  execute(range: { from: Date; to: Date }, limit: number): Promise<ExportOrderRowView[]>
}
