import { createToken } from '@common/di'

import type {
  IAccessTokens,
  ICsrfTokens,
  IOtpHasher,
  IOtpSender,
  IRefreshTokens,
  ISessionSettings,
  IUsersGateway,
} from '../../application'
import type { IOtpChallengeRepository, ISessionRepository } from '../../domain'

export const OTP_CHALLENGE_REPOSITORY = createToken<IOtpChallengeRepository>(
  'SESSION_OTP_CHALLENGE_REPOSITORY',
)
export const SESSION_REPOSITORY = createToken<ISessionRepository>('SESSION_REPOSITORY')
export const OTP_HASHER = createToken<IOtpHasher>('SESSION_OTP_HASHER')
export const OTP_SENDER = createToken<IOtpSender>('SESSION_OTP_SENDER')
export const ACCESS_TOKENS = createToken<IAccessTokens>('SESSION_ACCESS_TOKENS')
export const CSRF_TOKENS = createToken<ICsrfTokens>('SESSION_CSRF_TOKENS')
export const REFRESH_TOKENS = createToken<IRefreshTokens>('SESSION_REFRESH_TOKENS')
export const USERS_GATEWAY = createToken<IUsersGateway>('SESSION_USERS_GATEWAY')
export const SESSION_SETTINGS = createToken<ISessionSettings>('SESSION_SETTINGS')
