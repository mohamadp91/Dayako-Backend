import type { CartLine } from '../domain'
import { MAX_ITEM_QUANTITY } from '../domain'
import type { IProductCatalog } from './ports'

export interface CartLineView {
  productId: string
  slug: string | null
  name: string | null
  imageKey: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
  available: boolean
  inStock: boolean
  availableQuantity: number
}
export interface CartView {
  items: CartLineView[]
  itemsTotal: number
  itemCount: number
}
export async function buildCart(lines: CartLine[], catalog: IProductCatalog): Promise<CartView> {
  const products = new Map(
    (await catalog.lookup(lines.map((line) => line.productId))).map((product) => [
      product.id,
      product,
    ]),
  )
  const items = lines.map((line): CartLineView => {
    const product = products.get(line.productId)
    if (!product)
      return {
        productId: line.productId,
        slug: null,
        name: null,
        imageKey: null,
        unitPrice: 0,
        quantity: line.quantity,
        lineTotal: 0,
        available: false,
        inStock: false,
        availableQuantity: 0,
      }
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageKey: product.imageKey,
      unitPrice: product.price,
      quantity: line.quantity,
      lineTotal: product.price * line.quantity,
      available: true,
      inStock: product.stock >= line.quantity,
      availableQuantity: Math.min(product.stock, MAX_ITEM_QUANTITY),
    }
  })
  const available = items.filter((item) => item.available)
  return {
    items,
    itemsTotal: available.reduce((sum, item) => sum + item.lineTotal, 0),
    itemCount: available.reduce((sum, item) => sum + item.quantity, 0),
  }
}
