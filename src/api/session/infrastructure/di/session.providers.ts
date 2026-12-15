import type { Provider } from '@nestjs/common'

import { APP_LOGGER_SERVICE, provideClass } from '@common/di'

import {
  AUTHENTICATE_REQUEST,
  AuthenticateRequestUseCase,
  GET_CSRF_TOKEN,
  GetCsrfTokenUseCase,
  LOGOUT,
  LOGOUT_ALL,
  LogoutAllUseCase,
  LogoutUseCase,
  REFRESH_SESSION,
  REQUEST_OTP,
  RefreshSessionUseCase,
  RequestOtpUseCase,
  SESSION_TOKENS,
  SessionTokens,
  VERIFY_OTP,
  VerifyOtpUseCase,
} from '../../application'
import {
  ACCESS_TOKENS,
  CSRF_TOKENS,
  OTP_CHALLENGE_REPOSITORY,
  OTP_HASHER,
  OTP_SENDER,
  REFRESH_TOKENS,
  SESSION_REPOSITORY,
  SESSION_SETTINGS,
  USERS_GATEWAY,
} from './session.tokens'

export const SessionUseCaseProviders: Provider[] = [
  provideClass(SESSION_TOKENS, SessionTokens, [ACCESS_TOKENS, CSRF_TOKENS, SESSION_SETTINGS]),
  provideClass(REQUEST_OTP, RequestOtpUseCase, [
    OTP_CHALLENGE_REPOSITORY,
    OTP_HASHER,
    OTP_SENDER,
    SESSION_SETTINGS,
  ]),
  provideClass(VERIFY_OTP, VerifyOtpUseCase, [
    OTP_CHALLENGE_REPOSITORY,
    OTP_HASHER,
    USERS_GATEWAY,
    SESSION_REPOSITORY,
    REFRESH_TOKENS,
    SESSION_TOKENS,
    SESSION_SETTINGS,
  ]),
  provideClass(REFRESH_SESSION, RefreshSessionUseCase, [
    SESSION_REPOSITORY,
    USERS_GATEWAY,
    REFRESH_TOKENS,
    SESSION_TOKENS,
    SESSION_SETTINGS,
    APP_LOGGER_SERVICE,
  ]),
  provideClass(LOGOUT, LogoutUseCase, [SESSION_REPOSITORY, REFRESH_TOKENS]),
  provideClass(LOGOUT_ALL, LogoutAllUseCase, [SESSION_REPOSITORY]),
  provideClass(GET_CSRF_TOKEN, GetCsrfTokenUseCase, [CSRF_TOKENS]),
  provideClass(AUTHENTICATE_REQUEST, AuthenticateRequestUseCase, [
    ACCESS_TOKENS,
    CSRF_TOKENS,
    SESSION_REPOSITORY,
    USERS_GATEWAY,
  ]),
]
