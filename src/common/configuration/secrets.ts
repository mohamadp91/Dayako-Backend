import type { ConfigProvider } from './config.provider'

export const SECRET_TYPES = ['ACCESS_TOKEN_SECRET', 'CSRF_TOKEN_SECRET'] as const
export type SecretType = (typeof SECRET_TYPES)[number]

export const SECRET_KEYS: ReadonlySet<string> = new Set([
  ...SECRET_TYPES.flatMap((type) => [`${type}_CURRENT`, `${type}_PREVIOUS`]),
  'OTP_HASH_SECRET',
  'SMS_API_KEY',
  'S3_ACCESS_KEY_ID',
  'S3_SECRET_ACCESS_KEY',
])

const MIN_SECRET_LENGTH = 32

export function requireStrongSecret(config: ConfigProvider, key: string): string {
  const value = config.get(key)
  if (value.length < MIN_SECRET_LENGTH) {
    throw new Error(`${key} must be at least ${MIN_SECRET_LENGTH} characters`)
  }
  return value
}

export function requireSecret(config: ConfigProvider, key: string): string {
  const value = config.getOptional(key)
  if (!value) throw new Error(`Missing configuration key ${key}`)
  return value
}

export const getSigningSecret = (config: ConfigProvider, type: SecretType): string =>
  requireStrongSecret(config, `${type}_CURRENT`)

export function getVerificationSecrets(config: ConfigProvider, type: SecretType): string[] {
  const previous = config.getOptional(`${type}_PREVIOUS`)
  return [getSigningSecret(config, type), ...(previous ? [previous] : [])]
}
