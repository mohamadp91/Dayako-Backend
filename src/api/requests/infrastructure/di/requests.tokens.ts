import { createToken } from '@common/di'

import type { IProductCatalog } from '../../application'
import type { IRequestRepository } from '../../domain'

export const REQUEST_REPOSITORY = createToken<IRequestRepository>('REQUESTS_REQUEST_REPOSITORY')
export const PRODUCT_CATALOG = createToken<IProductCatalog>('REQUESTS_PRODUCT_CATALOG')
