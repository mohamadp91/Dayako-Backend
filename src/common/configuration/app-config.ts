import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'

export const NODE_ENVS = ['development', 'test', 'production'] as const
export type NodeEnv = (typeof NODE_ENVS)[number]
export const LOCALES = ['en', 'fa'] as const
export type Locale = (typeof LOCALES)[number]
export const LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'] as const
export const SMS_DRIVERS = ['memory', 'log', 'http'] as const
export type SmsDriver = (typeof SMS_DRIVERS)[number]

const nonEmpty = z.string().min(1)
const port = z.coerce.number().int().min(1).max(65_535)
const origin = z.url().transform((value) => new URL(value).origin)

const postgresSchema = z.object({
  engine: z.literal('postgres'),
  host: nonEmpty,
  port,
  name: nonEmpty,
  username: nonEmpty,
  password: nonEmpty.optional(),
  poolMax: z.coerce.number().int().min(1).max(100).default(10),
  ssl: z.object({ caPath: nonEmpty, certPath: nonEmpty, keyPath: nonEmpty }).optional(),
})

const pgliteSchema = z.object({
  engine: z.literal('pglite'),
  dataDir: nonEmpty.optional(), // omitted: in-memory
})

export const databaseConfigSchema = z.discriminatedUnion('engine', [postgresSchema, pgliteSchema])
export type DatabaseConfig = z.infer<typeof databaseConfigSchema>

const isRegex = (value: string): boolean => {
  try {
    new RegExp(value)
    return true
  } catch {
    return false
  }
}

const headersSchema = z
  .string()
  .optional()
  .transform((raw, ctx): Record<string, string> => {
    if (raw === undefined) return {}
    try {
      const parsed = z.record(z.string(), z.string()).safeParse(JSON.parse(raw))
      if (parsed.success) return parsed.data
    } catch {
      // not JSON: reported below
    }
    ctx.addIssue({ code: 'custom', message: 'must be a JSON object whose values are strings' })
    return z.NEVER
  })

const smsHttpSchema = z.object({
  url: z.url(),
  method: z.enum(['GET', 'POST', 'PUT']).default('POST'),
  contentType: z.enum(['json', 'form']).default('json'),
  headers: headersSchema,
  body: z.string().max(2000).optional(),
  sender: nonEmpty.max(64).optional(),
  successPattern: z
    .string()
    .max(200)
    .refine(isRegex, 'must be a valid regular expression')
    .optional(),
  timeoutMs: z.coerce.number().int().min(500).max(30_000).default(5000),
})
export type SmsHttpConfig = z.output<typeof smsHttpSchema>

const appConfigSchema = z
  .object({
    nodeEnv: z.enum(NODE_ENVS).default('development'),
    appName: z.string().min(1).max(64).optional(),
    port: port.default(3000),
    host: nonEmpty.default('0.0.0.0'),
    trustProxy: z.stringbool().default(false),
    bodyLimitBytes: z.coerce.number().int().min(1024).max(52_428_800).default(1_048_576),
    logLevel: z.enum(LOG_LEVELS).default('info'),
    defaultLocale: z.enum(LOCALES).default('fa'),
    frontendUrl: origin.optional(),
    frontendUrlDev: origin.optional(),
    throttleEnabled: z.stringbool().default(true),
    cookieDomain: nonEmpty.optional(),
    smsDriver: z.enum(SMS_DRIVERS).default('memory'),
    smsHttp: smsHttpSchema.optional(),
    database: databaseConfigSchema,
  })
  .superRefine((config, ctx) => {
    const add = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })

    if (config.smsDriver === 'http' && !config.smsHttp) {
      add('SMS_HTTP_URL', 'SMS_HTTP_URL is required when SMS_DRIVER is http')
    }

    if (config.nodeEnv === 'production') {
      if (!config.frontendUrl) add('FRONTEND_URL', 'FRONTEND_URL is required in production')
      if (config.smsDriver !== 'http') {
        add('SMS_DRIVER', 'SMS_DRIVER must be http in production')
      } else if (config.smsHttp && !config.smsHttp.url.startsWith('https://')) {
        add('SMS_HTTP_URL', 'SMS_HTTP_URL must use https in production')
      }
      if (config.database.engine !== 'postgres') {
        add('DB', 'DB must be postgres in production')
      } else {
        if (!config.database.ssl) {
          add(
            'POSTGRES_CA_PATH',
            'POSTGRES_CA_PATH, POSTGRES_APP_CERT_PATH and POSTGRES_APP_KEY_PATH are required in production',
          )
        }
        if (config.database.password) {
          add('DB_PASSWORD', 'DB_PASSWORD must be absent in production (client certificate login)')
        }
      }
    } else if (config.database.engine === 'postgres' && !config.database.password) {
      add('DB_PASSWORD', 'DB_PASSWORD is required outside production')
    }
  })

export type AppConfig = z.output<typeof appConfigSchema>

export class ConfigurationError extends Error {
  constructor(lines: string[]) {
    super(`Invalid configuration:\n${lines.map((line) => `- ${line}`).join('\n')}`)
    this.name = 'ConfigurationError'
  }
}

type EnvReader = (key: string) => string | undefined

const ENV_NAMES: Record<string, string> = {
  nodeEnv: 'NODE_ENV',
  appName: 'APP_NAME',
  port: 'PORT',
  host: 'HOST',
  trustProxy: 'TRUST_PROXY',
  bodyLimitBytes: 'BODY_LIMIT_BYTES',
  logLevel: 'LOG_LEVEL',
  defaultLocale: 'DEFAULT_LOCALE',
  frontendUrl: 'FRONTEND_URL',
  frontendUrlDev: 'FRONTEND_URL_DEV',
  throttleEnabled: 'THROTTLE_ENABLED',
  cookieDomain: 'COOKIE_DOMAIN',
  smsDriver: 'SMS_DRIVER',
  'smsHttp.url': 'SMS_HTTP_URL',
  'smsHttp.method': 'SMS_HTTP_METHOD',
  'smsHttp.contentType': 'SMS_HTTP_CONTENT_TYPE',
  'smsHttp.headers': 'SMS_HTTP_HEADERS',
  'smsHttp.body': 'SMS_HTTP_BODY',
  'smsHttp.sender': 'SMS_SENDER_NUMBER',
  'smsHttp.successPattern': 'SMS_HTTP_SUCCESS_PATTERN',
  'smsHttp.timeoutMs': 'SMS_HTTP_TIMEOUT_MS',
  database: 'DB',
  'database.engine': 'DB',
  'database.host': 'DB_HOST',
  'database.port': 'DB_PORT',
  'database.name': 'DB_NAME',
  'database.username': 'DB_APP_USERNAME',
  'database.password': 'DB_PASSWORD',
  'database.poolMax': 'DB_POOL_MAX',
  'database.dataDir': 'DB_PGLITE_DATA_DIR',
  'database.ssl.caPath': 'POSTGRES_CA_PATH',
  'database.ssl.certPath': 'POSTGRES_APP_CERT_PATH',
  'database.ssl.keyPath': 'POSTGRES_APP_KEY_PATH',
}

function readEnvObject(get: EnvReader): Record<string, unknown> {
  const read = (key: string): string | undefined => {
    const value = get(key)?.trim()
    return value ? value : undefined
  }
  const ssl = {
    caPath: read('POSTGRES_CA_PATH'),
    certPath: read('POSTGRES_APP_CERT_PATH'),
    keyPath: read('POSTGRES_APP_KEY_PATH'),
  }
  const engine = read('DB') ?? 'pglite'

  return {
    nodeEnv: read('NODE_ENV'),
    appName: read('APP_NAME'),
    port: read('PORT'),
    host: read('HOST'),
    trustProxy: read('TRUST_PROXY'),
    bodyLimitBytes: read('BODY_LIMIT_BYTES'),
    logLevel: read('LOG_LEVEL'),
    defaultLocale: read('DEFAULT_LOCALE'),
    frontendUrl: read('FRONTEND_URL'),
    frontendUrlDev: read('FRONTEND_URL_DEV'),
    throttleEnabled: read('THROTTLE_ENABLED'),
    cookieDomain: read('COOKIE_DOMAIN'),
    smsDriver: read('SMS_DRIVER'),
    smsHttp: read('SMS_HTTP_URL')
      ? {
          url: read('SMS_HTTP_URL'),
          method: read('SMS_HTTP_METHOD'),
          contentType: read('SMS_HTTP_CONTENT_TYPE'),
          headers: read('SMS_HTTP_HEADERS'),
          body: read('SMS_HTTP_BODY'),
          sender: read('SMS_SENDER_NUMBER'),
          successPattern: read('SMS_HTTP_SUCCESS_PATTERN'),
          timeoutMs: read('SMS_HTTP_TIMEOUT_MS'),
        }
      : undefined,
    database:
      engine === 'postgres'
        ? {
            engine,
            host: read('DB_HOST'),
            port: read('DB_PORT'),
            name: read('DB_NAME'),
            username: read('DB_APP_USERNAME'),
            password: read('DB_PASSWORD'),
            poolMax: read('DB_POOL_MAX'),
            ssl: Object.values(ssl).some(Boolean) ? ssl : undefined,
          }
        : { engine, dataDir: read('DB_PGLITE_DATA_DIR') },
  }
}

export function loadAppConfig(get: EnvReader): AppConfig {
  const result = appConfigSchema.safeParse(readEnvObject(get))
  if (!result.success) {
    throw new ConfigurationError(
      result.error.issues.map((issue) => {
        const path = issue.path.map(String).join('.')
        return `${ENV_NAMES[path] ?? path}: ${issue.message}`
      }),
    )
  }
  return result.data
}

export function envFilePath(nodeEnv: string | undefined = process.env.NODE_ENV): string {
  const safe = NODE_ENVS.find((value) => value === nodeEnv) ?? 'development'
  return join('env', safe, '.env')
}

export function readBootstrapConfig(): AppConfig {
  const file = envFilePath()
  if (existsSync(file)) process.loadEnvFile(file)
  return loadAppConfig((key) => process.env[key])
}
