import type { AppConfig, ConfigProvider } from '@common/configuration'

import type { IPaymentGateway } from '../../application'
import { MemoryPaymentGateway } from './memory-payment.gateway'
export function createPaymentGateway(config: AppConfig, settings: ConfigProvider): IPaymentGateway {
  const driver = settings.getOptional('PAYMENT_DRIVER')?.trim() || 'memory'
  if (driver !== 'memory')
    throw new Error(
      `PAYMENT_DRIVER=${driver} has no adapter yet. Add one in payment-gateway.factory.ts`,
    )
  if (config.nodeEnv === 'production')
    throw new Error(
      'PAYMENT_DRIVER=memory must not be used in production: add a real gateway adapter',
    )
  return new MemoryPaymentGateway()
}
