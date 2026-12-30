import { createToken } from '@common/di'

import type * as I from './interfaces'
import type { ISettingsReader } from './ports'

export const SETTINGS_READER = createToken<ISettingsReader>('SETTINGS_READER')
export const GET_SETTINGS = createToken<I.IGetSettings>('GET_SETTINGS')
export const UPDATE_SETTINGS = createToken<I.IUpdateSettings>('UPDATE_SETTINGS')
export const GET_PUBLIC_SETTINGS = createToken<I.IGetPublicSettings>('GET_PUBLIC_SETTINGS')
export const LIST_INTEGRATIONS = createToken<I.IListIntegrations>('LIST_INTEGRATIONS')
export const TEST_INTEGRATION = createToken<I.ITestIntegration>('TEST_INTEGRATION')
