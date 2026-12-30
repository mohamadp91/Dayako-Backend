import type { ProductRef, RequestView } from '../domain'
import type { IProductCatalog } from './ports'
export interface RequestDetail {
  view: RequestView
  product: ProductRef | null
}
export async function loadDetail(
  view: RequestView,
  catalog: IProductCatalog,
  forStaff: boolean,
): Promise<RequestDetail> {
  const [product] = view.request.productId ? await catalog.visible([view.request.productId]) : []
  return {
    view: forStaff ? view : { ...view, replies: view.replies.filter((reply) => !reply.internal) },
    product: product ?? null,
  }
}
