import { Body, Controller, Delete, Get, Inject, Param, Post, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser, Staff } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  APPROVE_REVIEW,
  DELETE_REVIEW,
  DISMISS_REPORTS,
  GET_ADMIN_REVIEW,
  type IApproveReview,
  type IDeleteReview,
  type IDismissReports,
  type IGetAdminReview,
  type IListAdminReviews,
  type IRejectReview,
  type IRemoveReply,
  type IReplyToReview,
  LIST_ADMIN_REVIEWS,
  REJECT_REVIEW,
  REMOVE_REPLY,
  REPLY_TO_REVIEW,
} from '../../application'
import {
  IdParamSchema,
  type ListAdminReviewsQuery,
  ListAdminReviewsQuerySchema,
  type RejectBody,
  RejectSchema,
  type ReplyBody,
  ReplySchema,
} from '../dto'
import { ReviewsPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListAdminReviewsQuerySchema)
const rejectPipe = new ZodValidationPipe(RejectSchema)
const replyPipe = new ZodValidationPipe(ReplySchema)

@Controller('admin/reviews')
@Throttle(ADMIN_THROTTLE)
export default class AdminReviewsController {
  constructor(
    @Inject(LIST_ADMIN_REVIEWS) private readonly listReviews: IListAdminReviews,
    @Inject(GET_ADMIN_REVIEW) private readonly getReview: IGetAdminReview,
    @Inject(APPROVE_REVIEW) private readonly approve: IApproveReview,
    @Inject(REJECT_REVIEW) private readonly reject: IRejectReview,
    @Inject(DISMISS_REPORTS) private readonly dismiss: IDismissReports,
    @Inject(REPLY_TO_REVIEW) private readonly replyTo: IReplyToReview,
    @Inject(REMOVE_REPLY) private readonly removeReply: IRemoveReply,
    @Inject(DELETE_REVIEW) private readonly deleteReview: IDeleteReview,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string) => this.storage.publicUrl(key)
  @Get()
  @Staff('support')
  async listController(@Query(listPipe) query: ListAdminReviewsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listReviews.execute(filter, { page, pageSize })
    return ok('REVIEWS_ADMIN_LIST_SUCCESS', 'common.reviews.adminListSuccess', {
      items: result.items.map((item) => ReviewsPresenter.adminReview(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Get(':id')
  @Staff('support')
  async getController(@Param('id', idPipe) id: string) {
    return ok(
      'REVIEWS_ADMIN_SUCCESS',
      'common.reviews.adminSuccess',
      ReviewsPresenter.adminReview(await this.getReview.execute(id), this.imageUrl),
    )
  }
  @Post(':id/approve')
  @Staff('support')
  async approveController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    return ok(
      'REVIEWS_APPROVE_SUCCESS',
      'common.reviews.approveSuccess',
      ReviewsPresenter.adminReview(await this.approve.execute(id, actor.id), this.imageUrl),
    )
  }
  @Post(':id/reject')
  @Staff('support')
  async rejectController(
    @Param('id', idPipe) id: string,
    @Body(rejectPipe) body: RejectBody,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'REVIEWS_REJECT_SUCCESS',
      'common.reviews.rejectSuccess',
      ReviewsPresenter.adminReview(
        await this.reject.execute(id, actor.id, body.reason),
        this.imageUrl,
      ),
    )
  }
  @Post(':id/dismiss-reports')
  @Staff('support')
  async dismissController(@Param('id', idPipe) id: string) {
    return ok(
      'REVIEWS_DISMISS_SUCCESS',
      'common.reviews.dismissSuccess',
      ReviewsPresenter.adminReview(await this.dismiss.execute(id), this.imageUrl),
    )
  }
  @Post(':id/reply')
  @Staff('support')
  async replyController(
    @Param('id', idPipe) id: string,
    @Body(replyPipe) body: ReplyBody,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'REVIEWS_REPLY_SUCCESS',
      'common.reviews.replySuccess',
      ReviewsPresenter.adminReview(
        await this.replyTo.execute(id, actor.id, body.body),
        this.imageUrl,
      ),
    )
  }
  @Delete(':id/reply')
  @Staff('support')
  async removeReplyController(@Param('id', idPipe) id: string) {
    return ok(
      'REVIEWS_REPLY_REMOVE_SUCCESS',
      'common.reviews.replyRemoveSuccess',
      ReviewsPresenter.adminReview(await this.removeReply.execute(id), this.imageUrl),
    )
  }
  @Delete(':id')
  @AdminOnly()
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteReview.execute(id)
    return ok('REVIEWS_ADMIN_DELETE_SUCCESS', 'common.reviews.adminDeleteSuccess', {})
  }
}
