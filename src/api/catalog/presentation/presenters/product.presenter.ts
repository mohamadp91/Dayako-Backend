import type { GarageVehicleView, ProductCard, ProductDetail } from '@api/catalog/domain'

import type { ImageUrl } from './catalog.presenter'

const discountPercent = (price: number, compareAtPrice: number | null): number | null =>
  compareAtPrice && compareAtPrice > price
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : null

export class ProductPresenter {
  static card(card: ProductCard, imageUrl: ImageUrl) {
    return {
      id: card.id,
      slug: card.slug,
      name: card.name,
      price: card.price,
      compareAtPrice: card.compareAtPrice,
      discountPercent: discountPercent(card.price, card.compareAtPrice),
      inStock: card.stock > 0,
      imageUrl: card.imageKey ? imageUrl(card.imageKey) : null,
      categoryId: card.categoryId,
      brandId: card.brandId,
      labels: card.labels,
    }
  }

  static adminCard(card: ProductCard, imageUrl: ImageUrl) {
    return {
      ...ProductPresenter.card(card, imageUrl),
      sku: card.sku,
      status: card.status,
      stock: card.stock,
      isUniversal: card.isUniversal,
      publishedAt: card.publishedAt?.toISOString() ?? null,
      createdAt: card.createdAt.toISOString(),
    }
  }

  private static body(detail: ProductDetail, imageUrl: ImageUrl) {
    const { product } = detail
    return {
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      partNumber: product.partNumber,
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      discountPercent: discountPercent(product.price, product.compareAtPrice),
      inStock: product.stock > 0,
      isUniversal: product.isUniversal,
      labels: detail.labels,
      category: detail.category,
      brand: detail.brand,
      images: detail.images.map((image) => ({ id: image.id, url: imageUrl(image.key) })),
      specs: detail.specs,
      fitments: detail.fitments,
    }
  }

  static detail(detail: ProductDetail, imageUrl: ImageUrl) {
    return ProductPresenter.body(detail, imageUrl)
  }

  static adminDetail(detail: ProductDetail, imageUrl: ImageUrl) {
    const { product } = detail
    return {
      ...ProductPresenter.body(detail, imageUrl),
      status: product.status,
      stock: product.stock,
      favoriteCount: product.favoriteCount,
      manualLabels: detail.manualLabels,
      publishedAt: product.publishedAt?.toISOString() ?? null,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    }
  }
}

export class MyCatalogPresenter {
  static vehicle(vehicle: GarageVehicleView) {
    return {
      id: vehicle.id,
      vehicleModelId: vehicle.vehicleModelId,
      modelName: vehicle.modelName,
      brandId: vehicle.brandId,
      brandName: vehicle.brandName,
      year: vehicle.year,
      title: vehicle.title,
    }
  }
}
