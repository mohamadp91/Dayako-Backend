import { createToken } from '@common/di'

import type * as I from './interfaces'
import type { SessionTokens } from './services/session-tokens'

export const REQUEST_OTP = createToken<I.IRequestOtp>('REQUEST_OTP')
export const VERIFY_OTP = createToken<I.IVerifyOtp>('VERIFY_OTP')
export const REFRESH_SESSION = createToken<I.IRefreshSession>('REFRESH_SESSION')
export const LOGOUT = createToken<I.ILogout>('LOGOUT')
export const LOGOUT_ALL = createToken<I.ILogoutAll>('LOGOUT_ALL')
export const GET_CSRF_TOKEN = createToken<I.IGetCsrfToken>('GET_CSRF_TOKEN')
export const AUTHENTICATE_REQUEST = createToken<I.IAuthenticateRequest>('AUTHENTICATE_REQUEST')
export const SESSION_TOKENS = createToken<SessionTokens>('SESSION_TOKENS')
