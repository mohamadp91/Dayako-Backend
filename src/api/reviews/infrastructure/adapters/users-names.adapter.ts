import { Inject, Injectable } from '@nestjs/common'

import { USER_NAMES, type IUserNames as UsersNames } from '@api/users/application/user-names'

import type { IUserNames } from '../../application'

@Injectable()
export class UsersNamesAdapter implements IUserNames {
  constructor(@Inject(USER_NAMES) private readonly names: UsersNames) {}
  find(userId: string): Promise<{ firstName: string | null; lastName: string | null } | null> {
    return this.names.find(userId)
  }
}
