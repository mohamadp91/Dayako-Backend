import { Controller, Get, Inject, Param, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import { type IListProductReviews, LIST_PRODUCT_REVIEWS } from '../../application'
import { type ProductReviewsQuery, ProductReviewsQuerySchema, SlugParamSchema } from '../dto'
import { ReviewsPresenter } from '../presenters'

const slugPipe = new ZodValidationPipe(SlugParamSchema)
const queryPipe = new ZodValidationPipe(ProductReviewsQuerySchema)

@Controller('products')
@Throttle(PUBLIC_READ_THROTTLE)
export default class ProductReviewsController {
  constructor(
    @Inject(LIST_PRODUCT_REVIEWS) private readonly listReviews: IListProductReviews,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Get(':slug/reviews')
  @Public()
  async listController(
    @Param('slug', slugPipe) slug: string,
    @Query(queryPipe) query: ProductReviewsQuery,
  ) {
    const { page, pageSize, ...filter } = query
    const result = await this.listReviews.execute(slug, filter, { page, pageSize })
    return ok('REVIEWS_PRODUCT_LIST_SUCCESS', 'common.reviews.productListSuccess', {
      summary: ReviewsPresenter.summary(result.summary),
      items: result.page.items.map((item) => ReviewsPresenter.publicReview(item, this.imageUrl)),
      total: result.page.total,
      page: result.page.page,
      pageSize: result.page.pageSize,
    })
  }
}
