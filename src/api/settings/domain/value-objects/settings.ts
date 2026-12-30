export const SETTING_GROUPS = ['commission', 'orders', 'shipping', 'reviews', 'catalog'] as const
export type SettingGroup = (typeof SETTING_GROUPS)[number]
export type SettingValue = number | boolean
export type SettingSource = 'override' | 'env' | 'default'
const MAX_AMOUNT = 2_000_000_000

interface BaseSetting {
  key: string
  group: SettingGroup
  public: boolean
  envKey?: string
}
export interface NumberSetting extends BaseSetting {
  type: 'int' | 'decimal'
  min: number
  max: number
  decimals: number
  default: number
}
export interface BooleanSetting extends BaseSetting {
  type: 'bool'
  default: boolean
}
export type SettingDefinition = NumberSetting | BooleanSetting

const int = (
  key: string,
  group: SettingGroup,
  min: number,
  max: number,
  fallback: number,
  extra: { envKey?: string; public?: boolean } = {},
): NumberSetting => ({
  key,
  group,
  type: 'int',
  min,
  max,
  decimals: 0,
  default: fallback,
  public: extra.public ?? false,
  envKey: extra.envKey,
})
const flag = (
  key: string,
  group: SettingGroup,
  fallback: boolean,
  extra: { envKey?: string; public?: boolean } = {},
): BooleanSetting => ({
  key,
  group,
  type: 'bool',
  default: fallback,
  public: extra.public ?? false,
  envKey: extra.envKey,
})

export const SETTING_DEFINITIONS: readonly SettingDefinition[] = [
  {
    key: 'commission.percent',
    group: 'commission',
    type: 'decimal',
    min: 0,
    max: 100,
    decimals: 2,
    default: 10,
    public: false,
    envKey: 'COMMISSION_PERCENT',
  },
  int('orders.paymentWindowMinutes', 'orders', 5, 1440, 30, {
    envKey: 'ORDERS_PAYMENT_WINDOW_MINUTES',
  }),
  flag('orders.codEnabled', 'orders', true, { public: true }),
  flag('orders.onlinePaymentEnabled', 'orders', true, { public: true }),
  int('orders.bestSellerDays', 'orders', 1, 365, 30, { envKey: 'ORDERS_BEST_SELLER_DAYS' }),
  int('orders.bestSellerTop', 'orders', 1, 100, 12, { envKey: 'ORDERS_BEST_SELLER_TOP' }),
  int('orders.bestSellerMinUnits', 'orders', 1, 1000, 5, {
    envKey: 'ORDERS_BEST_SELLER_MIN_UNITS',
  }),
  int('shipping.tehranFee', 'shipping', 0, MAX_AMOUNT, 50_000, {
    envKey: 'SHIPPING_TEHRAN_FEE',
    public: true,
  }),
  int('shipping.otherFee', 'shipping', 0, MAX_AMOUNT, 120_000, {
    envKey: 'SHIPPING_OTHER_FEE',
    public: true,
  }),
  int('shipping.freeOver', 'shipping', 0, MAX_AMOUNT, 0, {
    envKey: 'SHIPPING_FREE_OVER',
    public: true,
  }),
  flag('reviews.autoPublish', 'reviews', true, { envKey: 'REVIEWS_AUTO_PUBLISH' }),
  int('catalog.popularMinFavorites', 'catalog', 0, 1000, 10, {
    envKey: 'CATALOG_POPULAR_MIN_FAVORITES',
  }),
]
export const definitionOf = (key: string): SettingDefinition | undefined =>
  SETTING_DEFINITIONS.find((item) => item.key === key)

export function normalizeSetting(
  definition: SettingDefinition,
  value: unknown,
): SettingValue | null {
  if (definition.type === 'bool') return typeof value === 'boolean' ? value : null
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < definition.min ||
    value > definition.max
  )
    return null
  if (definition.type === 'int') return Number.isInteger(value) ? value : null
  return Number(value.toFixed(definition.decimals)) === value ? value : null
}
const TRUE_WORDS = ['true', '1', 'yes', 'on']
const FALSE_WORDS = ['false', '0', 'no', 'off']
export function parseEnvSetting(
  definition: SettingDefinition,
  raw: string | undefined,
): SettingValue | null {
  const text = raw?.trim().toLowerCase()
  if (!text) return null
  if (definition.type === 'bool') {
    if (TRUE_WORDS.includes(text)) return true
    if (FALSE_WORDS.includes(text)) return false
    return null
  }
  return normalizeSetting(definition, Number(text))
}
export interface ResolvedSetting {
  value: SettingValue
  source: SettingSource
}
export function resolveSetting(
  definition: SettingDefinition,
  override: unknown,
  envRaw: string | undefined,
): ResolvedSetting {
  const fromAdmin = override === undefined ? null : normalizeSetting(definition, override)
  if (fromAdmin !== null) return { value: fromAdmin, source: 'override' }
  const fromEnv = parseEnvSetting(definition, envRaw)
  if (fromEnv !== null) return { value: fromEnv, source: 'env' }
  return { value: definition.default, source: 'default' }
}
export interface SettingEntry {
  key: string
  value: unknown
  updatedBy: string | null
  updatedAt: Date
}
export interface SettingView {
  key: string
  group: SettingGroup
  type: SettingDefinition['type']
  min: number | null
  max: number | null
  decimals: number | null
  default: SettingValue
  override: SettingValue | null
  effective: SettingValue
  source: SettingSource
  public: boolean
  updatedAt: Date | null
  updatedBy: string | null
}
export interface SettingChange {
  key: string
  value: SettingValue | null
}
export const INTEGRATION_KEYS = ['sms', 'storage', 'payment', 'shipping'] as const
export type IntegrationKey = (typeof INTEGRATION_KEYS)[number]
export interface IntegrationStatus {
  key: IntegrationKey
  driver: string
  ready: boolean
  testable: boolean
  warning: 'memory_driver' | 'missing_credentials' | null
}
export interface IntegrationTestResult {
  ok: boolean
}
