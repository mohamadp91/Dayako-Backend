import { createToken } from '@common/di'

import type * as I from './interfaces'

export const SUBMIT_REQUEST = createToken<I.ISubmitRequest>('SUBMIT_REQUEST')
export const LIST_MY_REQUESTS = createToken<I.IListMyRequests>('LIST_MY_REQUESTS')
export const GET_MY_REQUEST = createToken<I.IGetMyRequest>('GET_MY_REQUEST')
export const ADD_MY_REPLY = createToken<I.IAddMyReply>('ADD_MY_REPLY')
export const CANCEL_MY_REQUEST = createToken<I.ICancelMyRequest>('CANCEL_MY_REQUEST')
export const LIST_REQUESTS = createToken<I.IListRequests>('LIST_REQUESTS')
export const GET_REQUEST = createToken<I.IGetRequest>('GET_REQUEST')
export const ADD_STAFF_REPLY = createToken<I.IAddStaffReply>('ADD_STAFF_REPLY')
export const CHANGE_REQUEST_STATUS = createToken<I.IChangeRequestStatus>('CHANGE_REQUEST_STATUS')
export const CREATE_PRODUCT_FROM_REQUEST = createToken<I.ICreateProductFromRequest>(
  'CREATE_PRODUCT_FROM_REQUEST',
)
export const DELETE_REQUEST = createToken<I.IDeleteRequest>('DELETE_REQUEST')
export const GET_REQUEST_STATS = createToken<I.IGetRequestStats>('GET_REQUEST_STATS')
