import { Inject, Injectable } from '@nestjs/common'

import {
  FIND_DELIVERED_ITEM,
  type IFindDeliveredItem,
  type IListDeliveredItems,
  LIST_DELIVERED_ITEMS,
} from '@api/orders/application'

import type { IDeliveredItems } from '../../application'
import type { DeliveredItem } from '../../domain'

@Injectable()
export class OrdersDeliveredItemsAdapter implements IDeliveredItems {
  constructor(
    @Inject(FIND_DELIVERED_ITEM) private readonly findItem: IFindDeliveredItem,
    @Inject(LIST_DELIVERED_ITEMS) private readonly listItems: IListDeliveredItems,
  ) {}
  find(userId: string, orderItemId: string): Promise<DeliveredItem | null> {
    return this.findItem.execute(userId, orderItemId)
  }
  list(userId: string, limit: number): Promise<DeliveredItem[]> {
    return this.listItems.execute(userId, limit)
  }
}
