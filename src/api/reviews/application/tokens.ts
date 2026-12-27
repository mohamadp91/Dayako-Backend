import { createToken } from '@common/di'

import type * as I from './interfaces'

export const LIST_PRODUCT_REVIEWS = createToken<I.IListProductReviews>('LIST_PRODUCT_REVIEWS')
export const LIST_REVIEWABLE_ITEMS = createToken<I.IListReviewableItems>('LIST_REVIEWABLE_ITEMS')
export const SUBMIT_REVIEW = createToken<I.ISubmitReview>('SUBMIT_REVIEW')
export const LIST_MY_REVIEWS = createToken<I.IListMyReviews>('LIST_MY_REVIEWS')
export const UPDATE_MY_REVIEW = createToken<I.IUpdateMyReview>('UPDATE_MY_REVIEW')
export const DELETE_MY_REVIEW = createToken<I.IDeleteMyReview>('DELETE_MY_REVIEW')
export const PRESIGN_REVIEW_PHOTO = createToken<I.IPresignReviewPhoto>('PRESIGN_REVIEW_PHOTO')
export const ADD_HELPFUL_VOTE = createToken<I.IAddHelpfulVote>('ADD_HELPFUL_VOTE')
export const REMOVE_HELPFUL_VOTE = createToken<I.IRemoveHelpfulVote>('REMOVE_HELPFUL_VOTE')
export const REPORT_REVIEW = createToken<I.IReportReview>('REPORT_REVIEW')
export const LIST_ADMIN_REVIEWS = createToken<I.IListAdminReviews>('LIST_ADMIN_REVIEWS')
export const GET_ADMIN_REVIEW = createToken<I.IGetAdminReview>('GET_ADMIN_REVIEW')
export const APPROVE_REVIEW = createToken<I.IApproveReview>('APPROVE_REVIEW')
export const REJECT_REVIEW = createToken<I.IRejectReview>('REJECT_REVIEW')
export const DISMISS_REPORTS = createToken<I.IDismissReports>('DISMISS_REPORTS')
export const REPLY_TO_REVIEW = createToken<I.IReplyToReview>('REPLY_TO_REVIEW')
export const REMOVE_REPLY = createToken<I.IRemoveReply>('REMOVE_REPLY')
export const DELETE_REVIEW = createToken<I.IDeleteReview>('DELETE_REVIEW')
