import { createToken } from '@common/di'

export interface UserNames {
  firstName: string | null
  lastName: string | null
}

export interface IUserNames {
  find(userId: string): Promise<UserNames | null>
}

export const USER_NAMES = createToken<IUserNames>('USERS_USER_NAMES')
