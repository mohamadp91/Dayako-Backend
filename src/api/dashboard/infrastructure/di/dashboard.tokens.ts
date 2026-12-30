import { createToken } from '@common/di'

import type { IDashboardSources } from '../../application'
export const DASHBOARD_SOURCES = createToken<IDashboardSources>('DASHBOARD_SOURCES')
