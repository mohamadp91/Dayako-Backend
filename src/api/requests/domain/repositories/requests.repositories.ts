import type { PartRequest } from '../entities'
import type {
  Paged,
  ReplyProps,
  RequestFilter,
  RequestSummary,
  RequestView,
} from '../value-objects'

type Paging = { page: number; pageSize: number }

export interface IRequestRepository {
  /**
   * Saves the request. Counting the customer's open requests happens in the same step, one
   * customer at a time, so ten at once cannot become eleven. Returns the number, or `limit`
   * when the customer has too many open.
   */
  create(request: PartRequest, maxOpen: number): Promise<number | 'limit'>
  findById(id: string): Promise<PartRequest | null>
  /** Writes what a customer or the team can change: the state, never the text the customer wrote. */
  save(request: PartRequest): Promise<void>
  /** Saves a message and the request's new state together. */
  addReply(reply: ReplyProps, request: PartRequest): Promise<void>
  countReplies(requestId: string): Promise<number>
  getView(id: string): Promise<RequestView | null>
  listForUser(userId: string, paging: Paging): Promise<Paged<RequestSummary>>
  listAdmin(filter: RequestFilter, paging: Paging): Promise<Paged<RequestSummary>>
  delete(id: string): Promise<boolean>
  /** Number of requests awaiting staff response (open/in_progress with awaitingStaff=true). */
  countAwaitingStaff(): Promise<number>
}
