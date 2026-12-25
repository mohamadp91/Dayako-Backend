import type { Brand, Category, VehicleModel } from '@api/catalog/domain'

export type ImageUrl = (key: string) => string

export class CatalogPresenter {
  static category(category: Category, imageUrl: ImageUrl) {
    const p = category.toProps()
    return {
      id: p.id,
      parentId: p.parentId,
      slug: p.slug,
      name: p.name,
      imageUrl: p.imageKey ? imageUrl(p.imageKey) : null,
      position: p.position,
      isActive: p.isActive,
    }
  }

  static categoryDetail(category: Category, children: Category[], imageUrl: ImageUrl) {
    return {
      ...CatalogPresenter.category(category, imageUrl),
      children: children.map((child) => CatalogPresenter.category(child, imageUrl)),
    }
  }

  static brand(brand: Brand, imageUrl: ImageUrl) {
    const p = brand.toProps()
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      imageUrl: p.imageKey ? imageUrl(p.imageKey) : null,
      position: p.position,
      isActive: p.isActive,
    }
  }

  static vehicleModel(model: VehicleModel) {
    const p = model.toProps()
    return {
      id: p.id,
      brandId: p.brandId,
      slug: p.slug,
      name: p.name,
      yearFrom: p.yearFrom,
      yearTo: p.yearTo,
      isActive: p.isActive,
    }
  }
}
