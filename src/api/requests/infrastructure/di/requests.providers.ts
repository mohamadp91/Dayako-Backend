import type { Provider } from '@nestjs/common'

import GetRequestStatsUseCase from '@api/requests/application/use-cases/admin/get-request-stats.usecase'
import { provideClass } from '@common/di'

import {
  ADD_MY_REPLY,
  ADD_STAFF_REPLY,
  AddMyReplyUseCase,
  AddStaffReplyUseCase,
  CANCEL_MY_REQUEST,
  CancelMyRequestUseCase,
  CHANGE_REQUEST_STATUS,
  ChangeRequestStatusUseCase,
  CREATE_PRODUCT_FROM_REQUEST,
  CreateProductFromRequestUseCase,
  DELETE_REQUEST,
  DeleteRequestUseCase,
  GET_MY_REQUEST,
  GET_REQUEST,
  GET_REQUEST_STATS,
  GetMyRequestUseCase,
  GetRequestUseCase,
  LIST_MY_REQUESTS,
  LIST_REQUESTS,
  ListMyRequestsUseCase,
  ListRequestsUseCase,
  SUBMIT_REQUEST,
  SubmitRequestUseCase,
} from '../../application'
import { PRODUCT_CATALOG, REQUEST_REPOSITORY } from './requests.tokens'

export const RequestsUseCaseProviders: Provider[] = [
  provideClass(SUBMIT_REQUEST, SubmitRequestUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(LIST_MY_REQUESTS, ListMyRequestsUseCase, [REQUEST_REPOSITORY]),
  provideClass(GET_MY_REQUEST, GetMyRequestUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(ADD_MY_REPLY, AddMyReplyUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(CANCEL_MY_REQUEST, CancelMyRequestUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(LIST_REQUESTS, ListRequestsUseCase, [REQUEST_REPOSITORY]),
  provideClass(GET_REQUEST, GetRequestUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(ADD_STAFF_REPLY, AddStaffReplyUseCase, [REQUEST_REPOSITORY, PRODUCT_CATALOG]),
  provideClass(CHANGE_REQUEST_STATUS, ChangeRequestStatusUseCase, [
    REQUEST_REPOSITORY,
    PRODUCT_CATALOG,
  ]),
  provideClass(CREATE_PRODUCT_FROM_REQUEST, CreateProductFromRequestUseCase, [
    REQUEST_REPOSITORY,
    PRODUCT_CATALOG,
  ]),
  provideClass(DELETE_REQUEST, DeleteRequestUseCase, [REQUEST_REPOSITORY]),
  provideClass(GET_REQUEST_STATS, GetRequestStatsUseCase, [REQUEST_REPOSITORY]),
]
