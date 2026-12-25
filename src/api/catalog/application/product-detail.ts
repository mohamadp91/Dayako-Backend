import {
  computeLabels,
  type ProductCard,
  type ProductDetail,
  type ProductSummary,
  type ProductView,
} from '../domain'
import type { ICatalogSettings } from './ports'

export const toDetail = (view: ProductView, settings: ICatalogSettings): ProductDetail => ({
  ...view,
  labels: computeLabels(
    { ...view.product, manualLabels: view.manualLabels },
    new Date(),
    settings.popularMinFavorites(),
  ),
})

export const toCards = (items: ProductSummary[], settings: ICatalogSettings): ProductCard[] => {
  const now = new Date()
  const threshold = settings.popularMinFavorites()
  return items.map((item) => ({ ...item, labels: computeLabels(item, now, threshold) }))
}
