import type { AdminReviewFilter, IReviewRepository, Paged, ReviewProps } from '../../../domain'
import type { IListAdminReviews } from '../../interfaces'
export default class ListAdminReviewsUseCase implements IListAdminReviews {
  constructor(private readonly reviews: IReviewRepository) {}
  execute(
    filter: AdminReviewFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<ReviewProps>> {
    return this.reviews.listAdmin(filter, paging)
  }
}
