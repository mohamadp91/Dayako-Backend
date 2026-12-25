import { ConflictError, NotFoundError, ValidationError } from '@common/errors/app-error'

export class CategoryNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.catalog.categoryNotFound', code: 'CATALOG_CATEGORY_NOT_FOUND' })
  }
}

export class BrandNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.catalog.brandNotFound', code: 'CATALOG_BRAND_NOT_FOUND' })
  }
}

export class VehicleModelNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.catalog.modelNotFound', code: 'CATALOG_MODEL_NOT_FOUND' })
  }
}

export class InvalidParentCategoryError extends ConflictError {
  constructor() {
    super({ message: 'errors.catalog.invalidParent', code: 'CATALOG_INVALID_PARENT' })
  }
}

export class InvalidYearRangeError extends ValidationError {
  constructor() {
    super({ message: 'errors.catalog.invalidYearRange', code: 'CATALOG_INVALID_YEAR_RANGE' })
  }
}

export class InvalidImageError extends ValidationError {
  constructor() {
    super({ message: 'errors.catalog.invalidImage', code: 'CATALOG_INVALID_IMAGE' })
  }
}

export class ProductNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.catalog.productNotFound', code: 'CATALOG_PRODUCT_NOT_FOUND' })
  }
}

export class ProductImageNotFoundError extends NotFoundError {
  constructor() {
    super({
      message: 'errors.catalog.productImageNotFound',
      code: 'CATALOG_PRODUCT_IMAGE_NOT_FOUND',
    })
  }
}

export class InvalidPriceError extends ValidationError {
  constructor() {
    super({ message: 'errors.catalog.invalidPrice', code: 'CATALOG_INVALID_PRICE' })
  }
}

export class InvalidCursorError extends ValidationError {
  constructor() {
    super({ message: 'errors.validation.invalidCursor', code: 'INVALID_CURSOR' })
  }
}

export class ImageLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.catalog.imageLimit', code: 'CATALOG_IMAGE_LIMIT' })
  }
}

export class InsufficientStockError extends ConflictError {
  constructor(productId?: string) {
    super({
      message: 'errors.catalog.insufficientStock',
      code: 'CATALOG_INSUFFICIENT_STOCK',
      details: productId ? { productId } : undefined,
    })
  }
}

export class ReservationReleasedError extends ConflictError {
  constructor() {
    super({ message: 'errors.catalog.reservationReleased', code: 'CATALOG_RESERVATION_RELEASED' })
  }
}

export class GarageVehicleNotFoundError extends NotFoundError {
  constructor() {
    super({
      message: 'errors.catalog.garageVehicleNotFound',
      code: 'CATALOG_GARAGE_VEHICLE_NOT_FOUND',
    })
  }
}

export class GarageLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.catalog.garageLimit', code: 'CATALOG_GARAGE_LIMIT' })
  }
}

export class VehicleYearUnsupportedError extends ValidationError {
  constructor() {
    super({
      message: 'errors.catalog.vehicleYearUnsupported',
      code: 'CATALOG_VEHICLE_YEAR_UNSUPPORTED',
    })
  }
}

export class FavoriteLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.catalog.favoriteLimit', code: 'CATALOG_FAVORITE_LIMIT' })
  }
}
