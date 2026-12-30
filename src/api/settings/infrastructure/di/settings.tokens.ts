import { createToken } from '@common/di'

import type { IIntegrations, ISettingsStore } from '../../application'
import type { ISettingsRepository } from '../../domain'

export const SETTINGS_REPOSITORY = createToken<ISettingsRepository>('SETTINGS_REPOSITORY')
export const SETTINGS_STORE = createToken<ISettingsStore>('SETTINGS_STORE')
export const INTEGRATIONS = createToken<IIntegrations>('SETTINGS_INTEGRATIONS')
