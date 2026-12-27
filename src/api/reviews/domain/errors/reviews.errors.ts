import { ConflictError, NotFoundError, ValidationError } from '@common/errors/app-error'

export class ReviewNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.reviews.reviewNotFound', code: 'REVIEWS_REVIEW_NOT_FOUND' })
  }
}
export class ReviewProductNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.reviews.productNotFound', code: 'REVIEWS_PRODUCT_NOT_FOUND' })
  }
}
export class ReviewableItemNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.reviews.itemNotFound', code: 'REVIEWS_ITEM_NOT_FOUND' })
  }
}
export class AlreadyReviewedError extends ConflictError {
  constructor() {
    super({ message: 'errors.reviews.alreadyReviewed', code: 'REVIEWS_ALREADY_REVIEWED' })
  }
}
export class InvalidReviewError extends ValidationError {
  constructor() {
    super({ message: 'errors.reviews.invalidReview', code: 'REVIEWS_INVALID_REVIEW' })
  }
}
export class InvalidReviewPhotoError extends ValidationError {
  constructor() {
    super({ message: 'errors.reviews.invalidPhoto', code: 'REVIEWS_INVALID_PHOTO' })
  }
}
export class InvalidReviewTransitionError extends ConflictError {
  constructor() {
    super({ message: 'errors.reviews.invalidTransition', code: 'REVIEWS_INVALID_TRANSITION' })
  }
}
export class OwnReviewError extends ConflictError {
  constructor() {
    super({ message: 'errors.reviews.ownReview', code: 'REVIEWS_OWN_REVIEW' })
  }
}
