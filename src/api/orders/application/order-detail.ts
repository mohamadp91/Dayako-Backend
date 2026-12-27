import {
  canCancelByCustomer,
  type HistoryEntry,
  type Order,
  type OrderItemProps,
  type OrderProps,
  type OrderSummary,
  type ShipmentInfo,
} from '../domain'
import type { IOrdersSettings, IShippingService } from './ports'

export interface OrderDetail {
  order: OrderProps
  items: OrderItemProps[]
  history: HistoryEntry[]
  shipment: ShipmentInfo | null
  code: string
  canCancel: boolean
  canPay: boolean
}
export interface OrderSummaryView extends OrderSummary {
  code: string
}
export const orderCode = (settings: IOrdersSettings, number: number) =>
  `${settings.codePrefix()}-${number}`
export async function loadDetail(
  order: Order,
  shipping: IShippingService,
  settings: IOrdersSettings,
  now = new Date(),
): Promise<OrderDetail> {
  const props = order.toProps()
  const shipment =
    props.status === 'shipped' || props.status === 'delivered'
      ? await shipping.findShipment(props.id)
      : null
  return {
    order: props,
    items: order.items,
    history: order.history,
    shipment,
    code: orderCode(settings, props.number),
    canCancel: canCancelByCustomer(props),
    canPay: order.isPayable(now),
  }
}
export const toSummaryViews = (
  items: OrderSummary[],
  settings: IOrdersSettings,
): OrderSummaryView[] => items.map((item) => ({ ...item, code: orderCode(settings, item.number) }))
