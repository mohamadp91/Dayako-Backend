import type { SuccessCookie } from '@common/api'
import type { AppConfig } from '@common/configuration'
import { API_PREFIX } from '@common/constants'

export const ACCESS_COOKIE = 'access_token'
export const REFRESH_COOKIE = 'refresh_token'

const base = (config: AppConfig) => ({
  httpOnly: true,
  secure: config.nodeEnv === 'production',
  sameSite: 'lax' as const,
  domain: config.cookieDomain,
})

const seconds = (date: Date): number =>
  Math.max(0, Math.floor((date.getTime() - Date.now()) / 1000))

export function sessionCookies(
  config: AppConfig,
  issued: {
    accessToken: string
    accessExpiresAt: Date
    refreshToken: string
    refreshExpiresAt: Date
  },
): SuccessCookie[] {
  return [
    {
      name: ACCESS_COOKIE,
      value: issued.accessToken,
      options: { ...base(config), path: '/', maxAge: seconds(issued.accessExpiresAt) },
    },
    {
      name: REFRESH_COOKIE,
      value: issued.refreshToken,
      options: {
        ...base(config),
        path: `/${API_PREFIX}/auth`,
        maxAge: seconds(issued.refreshExpiresAt),
      },
    },
  ]
}

export function clearedSessionCookies(config: AppConfig): SuccessCookie[] {
  return [
    { name: ACCESS_COOKIE, value: '', options: { ...base(config), path: '/', maxAge: 0 } },
    {
      name: REFRESH_COOKIE,
      value: '',
      options: { ...base(config), path: `/${API_PREFIX}/auth`, maxAge: 0 },
    },
  ]
}
