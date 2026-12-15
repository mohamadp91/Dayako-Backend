import { createToken } from '@common/di'

import type { IUsersSettings } from '../../application'
import type { IAddressRepository, IUserRepository } from '../../domain'

export const USER_REPOSITORY = createToken<IUserRepository>('USERS_USER_REPOSITORY')
export const ADDRESS_REPOSITORY = createToken<IAddressRepository>('USERS_ADDRESS_REPOSITORY')
export const USERS_SETTINGS = createToken<IUsersSettings>('USERS_SETTINGS')
