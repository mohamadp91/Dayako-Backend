import type { ProductDraft, ProductRef } from '../../domain'

/** What requests needs from the catalog. */
export interface IProductCatalog {
  /** Makes a draft product (the catalog checks it, and an editor finishes it there). */
  createDraft(draft: ProductDraft): Promise<ProductRef>
  /** Of these products, the ones shoppers can see now. */
  visible(ids: string[]): Promise<ProductRef[]>
}
