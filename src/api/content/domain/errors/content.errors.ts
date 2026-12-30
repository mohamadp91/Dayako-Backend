import { ConflictError, NotFoundError, ValidationError } from '@common/errors/app-error'

export class BlockNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.content.blockNotFound', code: 'CONTENT_BLOCK_NOT_FOUND' })
  }
}
export class PageNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.content.pageNotFound', code: 'CONTENT_PAGE_NOT_FOUND' })
  }
}
export class MessageNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.content.messageNotFound', code: 'CONTENT_MESSAGE_NOT_FOUND' })
  }
}
export class InvalidBlockError extends ValidationError {
  constructor() {
    super({ message: 'errors.content.invalidBlock', code: 'CONTENT_INVALID_BLOCK' })
  }
}
export class InvalidPageError extends ValidationError {
  constructor() {
    super({ message: 'errors.content.invalidPage', code: 'CONTENT_INVALID_PAGE' })
  }
}
export class ContentLimitError extends ConflictError {
  constructor() {
    super({ message: 'errors.content.limit', code: 'CONTENT_LIMIT' })
  }
}
export class InvalidContentImageError extends ValidationError {
  constructor() {
    super({ message: 'errors.content.invalidImage', code: 'CONTENT_INVALID_IMAGE' })
  }
}
export class PostNotFoundError extends NotFoundError {
  constructor() {
    super({ message: 'errors.content.postNotFound', code: 'CONTENT_POST_NOT_FOUND' })
  }
}
export class PostCategoryNotFoundError extends NotFoundError {
  constructor() {
    super({
      message: 'errors.content.postCategoryNotFound',
      code: 'CONTENT_POST_CATEGORY_NOT_FOUND',
    })
  }
}
export class InvalidPostError extends ValidationError {
  constructor() {
    super({ message: 'errors.content.invalidPost', code: 'CONTENT_INVALID_POST' })
  }
}
