import { createToken } from '@common/di'

import type * as I from './interfaces'

export const GET_CART = createToken<I.IGetCart>('GET_CART')
export const ADD_CART_ITEM = createToken<I.IAddCartItem>('ADD_CART_ITEM')
export const SET_CART_ITEM = createToken<I.ISetCartItem>('SET_CART_ITEM')
export const REMOVE_CART_ITEM = createToken<I.IRemoveCartItem>('REMOVE_CART_ITEM')
export const CLEAR_CART = createToken<I.IClearCart>('CLEAR_CART')
export const PLACE_ORDER = createToken<I.IPlaceOrder>('PLACE_ORDER')
export const LIST_MY_ORDERS = createToken<I.IListMyOrders>('LIST_MY_ORDERS')
export const GET_MY_ORDER = createToken<I.IGetMyOrder>('GET_MY_ORDER')
export const CANCEL_MY_ORDER = createToken<I.ICancelMyOrder>('CANCEL_MY_ORDER')
export const LIST_ADMIN_ORDERS = createToken<I.IListAdminOrders>('LIST_ADMIN_ORDERS')
export const GET_ADMIN_ORDER = createToken<I.IGetAdminOrder>('GET_ADMIN_ORDER')
export const SHIP_ORDER = createToken<I.IShipOrder>('SHIP_ORDER')
export const DELIVER_ORDER = createToken<I.IDeliverOrder>('DELIVER_ORDER')
export const CANCEL_ORDER = createToken<I.ICancelOrder>('CANCEL_ORDER')
export const EXPIRE_UNPAID_ORDERS = createToken<I.IExpireUnpaidOrders>('EXPIRE_UNPAID_ORDERS')
export const GET_ORDER_FOR_PAYMENT = createToken<I.IGetOrderForPayment>('GET_ORDER_FOR_PAYMENT')
export const MARK_ORDER_PAID = createToken<I.IMarkOrderPaid>('MARK_ORDER_PAID')
export const MARK_ORDER_PAYMENT_FAILED = createToken<I.IMarkOrderPaymentFailed>(
  'MARK_ORDER_PAYMENT_FAILED',
)
export const LIST_COMMISSION_ORDERS = createToken<I.IListCommissionOrders>('LIST_COMMISSION_ORDERS')
export const PREVIEW_COUPON = createToken<I.IPreviewCoupon>('PREVIEW_COUPON')
export const FIND_DELIVERED_ITEM = createToken<I.IFindDeliveredItem>('FIND_DELIVERED_ITEM')
export const LIST_DELIVERED_ITEMS = createToken<I.IListDeliveredItems>('LIST_DELIVERED_ITEMS')
export const REFRESH_BEST_SELLERS = createToken<I.IRefreshBestSellers>('REFRESH_BEST_SELLERS')
export const GET_ORDER_STATS = createToken<I.IGetOrderStats>('GET_ORDER_STATS')
export const EXPORT_ORDER_ROWS = createToken<I.IExportOrderRows>('EXPORT_ORDER_ROWS')
