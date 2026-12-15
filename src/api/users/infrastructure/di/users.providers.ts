import type { Provider } from '@nestjs/common'

import { APP_LOGGER_SERVICE, provideClass } from '@common/di'

import {
  BOOTSTRAP_ADMIN,
  BootstrapAdminUseCase,
  CREATE_MY_ADDRESS,
  CREATE_STAFF,
  CreateMyAddressUseCase,
  CreateStaffUseCase,
  DELETE_MY_ADDRESS,
  DeleteMyAddressUseCase,
  GET_AUTH_PRINCIPAL,
  GET_ME,
  GET_USER_DETAIL,
  GetAuthPrincipalUseCase,
  GetMeUseCase,
  GetUserDetailUseCase,
  LIST_MY_ADDRESSES,
  LIST_USERS,
  ListMyAddressesUseCase,
  ListUsersUseCase,
  RESOLVE_LOGIN_USER,
  ResolveLoginUserUseCase,
  SET_USER_NOTE,
  SET_USER_ROLE,
  SET_USER_STATUS,
  SetUserNoteUseCase,
  SetUserRoleUseCase,
  SetUserStatusUseCase,
  UPDATE_ME,
  UPDATE_MY_ADDRESS,
  UpdateMeUseCase,
  UpdateMyAddressUseCase,
} from '../../application'
import { ADDRESS_REPOSITORY, USER_REPOSITORY, USERS_SETTINGS } from './users.tokens'

export const UsersUseCaseProviders: Provider[] = [
  provideClass(GET_ME, GetMeUseCase, [USER_REPOSITORY]),
  provideClass(UPDATE_ME, UpdateMeUseCase, [USER_REPOSITORY]),
  provideClass(LIST_MY_ADDRESSES, ListMyAddressesUseCase, [ADDRESS_REPOSITORY]),
  provideClass(CREATE_MY_ADDRESS, CreateMyAddressUseCase, [ADDRESS_REPOSITORY]),
  provideClass(UPDATE_MY_ADDRESS, UpdateMyAddressUseCase, [ADDRESS_REPOSITORY]),
  provideClass(DELETE_MY_ADDRESS, DeleteMyAddressUseCase, [ADDRESS_REPOSITORY]),
  provideClass(LIST_USERS, ListUsersUseCase, [USER_REPOSITORY]),
  provideClass(GET_USER_DETAIL, GetUserDetailUseCase, [USER_REPOSITORY, ADDRESS_REPOSITORY]),
  provideClass(SET_USER_STATUS, SetUserStatusUseCase, [USER_REPOSITORY]),
  provideClass(SET_USER_ROLE, SetUserRoleUseCase, [USER_REPOSITORY]),
  provideClass(SET_USER_NOTE, SetUserNoteUseCase, [USER_REPOSITORY]),
  provideClass(CREATE_STAFF, CreateStaffUseCase, [USER_REPOSITORY]),
  provideClass(RESOLVE_LOGIN_USER, ResolveLoginUserUseCase, [USER_REPOSITORY]),
  provideClass(GET_AUTH_PRINCIPAL, GetAuthPrincipalUseCase, [USER_REPOSITORY]),
  provideClass(BOOTSTRAP_ADMIN, BootstrapAdminUseCase, [
    USER_REPOSITORY,
    USERS_SETTINGS,
    APP_LOGGER_SERVICE,
  ]),
]
