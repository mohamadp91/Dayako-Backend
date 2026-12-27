import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import type { AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  DELETE_MY_REVIEW,
  type IDeleteMyReview,
  type IListMyReviews,
  type IListReviewableItems,
  type IPresignReviewPhoto,
  type ISubmitReview,
  type IUpdateMyReview,
  LIST_MY_REVIEWS,
  LIST_REVIEWABLE_ITEMS,
  PRESIGN_REVIEW_PHOTO,
  SUBMIT_REVIEW,
  UPDATE_MY_REVIEW,
} from '../../application'
import {
  IdParamSchema,
  type PagingQuery,
  PagingQuerySchema,
  type PresignPhotoBody,
  PresignPhotoSchema,
  type SubmitReviewBody,
  SubmitReviewSchema,
  type UpdateReviewBody,
  UpdateReviewSchema,
} from '../dto'
import { ReviewsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const pagingPipe = new ZodValidationPipe(PagingQuerySchema)
const submitPipe = new ZodValidationPipe(SubmitReviewSchema)
const updatePipe = new ZodValidationPipe(UpdateReviewSchema)
const presignPipe = new ZodValidationPipe(PresignPhotoSchema)

@Controller('me/reviews')
export default class MyReviewsController {
  constructor(
    @Inject(LIST_REVIEWABLE_ITEMS) private readonly listReviewable: IListReviewableItems,
    @Inject(LIST_MY_REVIEWS) private readonly listMine: IListMyReviews,
    @Inject(SUBMIT_REVIEW) private readonly submit: ISubmitReview,
    @Inject(UPDATE_MY_REVIEW) private readonly update: IUpdateMyReview,
    @Inject(DELETE_MY_REVIEW) private readonly remove: IDeleteMyReview,
    @Inject(PRESIGN_REVIEW_PHOTO) private readonly presignPhoto: IPresignReviewPhoto,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Get('pending')
  @Authenticated()
  async pendingController(@ReqUser() actor: AuthUser) {
    const items = await this.listReviewable.execute(actor.id)
    return ok('REVIEWS_PENDING_LIST_SUCCESS', 'common.reviews.pendingListSuccess', {
      items: items.map((item) => ReviewsPresenter.reviewable(item, this.imageUrl)),
    })
  }
  @Post('photos/presign')
  @Authenticated()
  async presignController(@Body(presignPipe) body: PresignPhotoBody, @ReqUser() actor: AuthUser) {
    return ok(
      'REVIEWS_PHOTO_PRESIGN_SUCCESS',
      'common.reviews.photoPresignSuccess',
      await this.presignPhoto.execute(actor.id, body),
    )
  }
  @Get()
  @Authenticated()
  async listController(@Query(pagingPipe) query: PagingQuery, @ReqUser() actor: AuthUser) {
    const result = await this.listMine.execute(actor.id, query)
    return ok('REVIEWS_MY_LIST_SUCCESS', 'common.reviews.myListSuccess', {
      items: result.items.map((item) => ReviewsPresenter.myReview(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Post()
  @Authenticated()
  async submitController(@Body(submitPipe) body: SubmitReviewBody, @ReqUser() actor: AuthUser) {
    const review = await this.submit.execute(actor.id, body)
    return ok(
      'REVIEWS_SUBMIT_SUCCESS',
      'common.reviews.submitSuccess',
      ReviewsPresenter.myReview({ review, product: null }, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }
  @Patch(':id')
  @Authenticated()
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateReviewBody,
    @ReqUser() actor: AuthUser,
  ) {
    const review = await this.update.execute(actor.id, id, body)
    return ok(
      'REVIEWS_UPDATE_SUCCESS',
      'common.reviews.updateSuccess',
      ReviewsPresenter.myReview({ review, product: null }, this.imageUrl),
    )
  }
  @Delete(':id')
  @Authenticated()
  async deleteController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    await this.remove.execute(actor.id, id)
    return ok('REVIEWS_DELETE_SUCCESS', 'common.reviews.deleteSuccess', {})
  }
}
