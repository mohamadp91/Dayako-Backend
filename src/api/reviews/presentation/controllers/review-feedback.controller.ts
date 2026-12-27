import { Body, Controller, Delete, Inject, Param, Post } from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import type { AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  ADD_HELPFUL_VOTE,
  type IAddHelpfulVote,
  type IRemoveHelpfulVote,
  type IReportReview,
  REMOVE_HELPFUL_VOTE,
  REPORT_REVIEW,
} from '../../application'
import { IdParamSchema, type ReportBody, ReportSchema } from '../dto'

const idPipe = new ZodValidationPipe(IdParamSchema)
const reportPipe = new ZodValidationPipe(ReportSchema)

@Controller('reviews')
export default class ReviewFeedbackController {
  constructor(
    @Inject(ADD_HELPFUL_VOTE) private readonly addVote: IAddHelpfulVote,
    @Inject(REMOVE_HELPFUL_VOTE) private readonly removeVote: IRemoveHelpfulVote,
    @Inject(REPORT_REVIEW) private readonly report: IReportReview,
  ) {}
  @Post(':id/helpful')
  @Authenticated()
  async voteController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    await this.addVote.execute(actor.id, id)
    return ok('REVIEWS_VOTE_SUCCESS', 'common.reviews.voteSuccess', {})
  }
  @Delete(':id/helpful')
  @Authenticated()
  async unvoteController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    await this.removeVote.execute(actor.id, id)
    return ok('REVIEWS_VOTE_REMOVE_SUCCESS', 'common.reviews.voteRemoveSuccess', {})
  }
  @Post(':id/report')
  @Authenticated()
  async reportController(
    @Param('id', idPipe) id: string,
    @Body(reportPipe) body: ReportBody,
    @ReqUser() actor: AuthUser,
  ) {
    await this.report.execute(actor.id, id, body.reason)
    return ok('REVIEWS_REPORT_SUCCESS', 'common.reviews.reportSuccess', {})
  }
}
