import { Inject, Injectable } from '@nestjs/common'

import {
  GET_PRODUCT_PRICES,
  type IGetProductPrices,
  type ISetProductPrices,
  SET_PRODUCT_PRICES,
} from '@api/catalog/application'

import type { ICatalogPrices } from '../../application'
import type { PriceUpdate, ProductPrice } from '../../domain'
@Injectable()
export class CatalogPricesAdapter implements ICatalogPrices {
  constructor(
    @Inject(GET_PRODUCT_PRICES) private readonly getProductPrices: IGetProductPrices,
    @Inject(SET_PRODUCT_PRICES) private readonly setProductPrices: ISetProductPrices,
  ) {}
  getPrices(ids: string[]): Promise<ProductPrice[]> {
    return this.getProductPrices.execute(ids)
  }
  setPrices(changes: PriceUpdate[]): Promise<string[]> {
    return this.setProductPrices.execute(changes)
  }
}
