import type { Paged, ProductDraft, RequestFilter, RequestSummary, StaffStatus } from '../../domain'
import type { RequestDetail } from '../request-detail'

type Paging = { page: number; pageSize: number }

export interface SubmitRequestCommand {
  title: string
  description: string
  partNumber?: string | null
  vehicle?: string | null
  quantity?: number
}

export interface ISubmitRequest {
  execute(userId: string, command: SubmitRequestCommand): Promise<RequestDetail>
}

export interface IListMyRequests {
  execute(userId: string, paging: Paging): Promise<Paged<RequestSummary>>
}

export interface IGetMyRequest {
  execute(userId: string, id: string): Promise<RequestDetail>
}

export interface IAddMyReply {
  execute(userId: string, id: string, body: string): Promise<RequestDetail>
}

export interface ICancelMyRequest {
  execute(userId: string, id: string): Promise<RequestDetail>
}

export interface IListRequests {
  execute(filter: RequestFilter, paging: Paging): Promise<Paged<RequestSummary>>
}

export interface IGetRequest {
  execute(id: string): Promise<RequestDetail>
}

export interface IAddStaffReply {
  execute(
    id: string,
    actorId: string,
    command: { body: string; internal: boolean },
  ): Promise<RequestDetail>
}

export interface IChangeRequestStatus {
  execute(id: string, status: StaffStatus): Promise<RequestDetail>
}

export interface ICreateProductFromRequest {
  execute(id: string, actorId: string, draft: ProductDraft): Promise<RequestDetail>
}

export interface IDeleteRequest {
  execute(id: string): Promise<void>
}

/** For the dashboard. */
export interface IGetRequestStats {
  execute(): Promise<{ awaitingStaff: number }>
}
