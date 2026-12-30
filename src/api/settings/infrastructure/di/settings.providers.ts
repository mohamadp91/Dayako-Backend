import type { Provider } from '@nestjs/common'

import { provideClass } from '@common/di'

import {
  GET_PUBLIC_SETTINGS,
  GET_SETTINGS,
  GetPublicSettingsUseCase,
  GetSettingsUseCase,
  LIST_INTEGRATIONS,
  ListIntegrationsUseCase,
  TEST_INTEGRATION,
  TestIntegrationUseCase,
  UPDATE_SETTINGS,
  UpdateSettingsUseCase,
} from '../../application'
import { INTEGRATIONS, SETTINGS_REPOSITORY, SETTINGS_STORE } from './settings.tokens'

export const SettingsUseCaseProviders: Provider[] = [
  provideClass(GET_SETTINGS, GetSettingsUseCase, [SETTINGS_STORE]),
  provideClass(UPDATE_SETTINGS, UpdateSettingsUseCase, [SETTINGS_REPOSITORY, SETTINGS_STORE]),
  provideClass(GET_PUBLIC_SETTINGS, GetPublicSettingsUseCase, [SETTINGS_STORE]),
  provideClass(LIST_INTEGRATIONS, ListIntegrationsUseCase, [INTEGRATIONS]),
  provideClass(TEST_INTEGRATION, TestIntegrationUseCase, [INTEGRATIONS]),
]
