import { createToken } from '@common/di'

import type * as I from './interfaces'

export const GET_ME = createToken<I.IGetMe>('GET_ME')
export const UPDATE_ME = createToken<I.IUpdateMe>('UPDATE_ME')
export const LIST_MY_ADDRESSES = createToken<I.IListMyAddresses>('LIST_MY_ADDRESSES')
export const CREATE_MY_ADDRESS = createToken<I.ICreateMyAddress>('CREATE_MY_ADDRESS')
export const UPDATE_MY_ADDRESS = createToken<I.IUpdateMyAddress>('UPDATE_MY_ADDRESS')
export const DELETE_MY_ADDRESS = createToken<I.IDeleteMyAddress>('DELETE_MY_ADDRESS')
export const LIST_USERS = createToken<I.IListUsers>('LIST_USERS')
export const GET_USER_DETAIL = createToken<I.IGetUserDetail>('GET_USER_DETAIL')
export const SET_USER_STATUS = createToken<I.ISetUserStatus>('SET_USER_STATUS')
export const SET_USER_ROLE = createToken<I.ISetUserRole>('SET_USER_ROLE')
export const SET_USER_NOTE = createToken<I.ISetUserNote>('SET_USER_NOTE')
export const CREATE_STAFF = createToken<I.ICreateStaff>('CREATE_STAFF')
export const RESOLVE_LOGIN_USER = createToken<I.IResolveLoginUser>('RESOLVE_LOGIN_USER')
export const GET_AUTH_PRINCIPAL = createToken<I.IGetAuthPrincipal>('GET_AUTH_PRINCIPAL')
export const BOOTSTRAP_ADMIN = createToken<I.IBootstrapAdmin>('BOOTSTRAP_ADMIN')
