import {
  type Address,
  type IAddressRepository,
  type IUserRepository,
  type User,
  UserNotFoundError,
} from '@api/users/domain'

import type { IGetUserDetail } from '../../interfaces'

export default class GetUserDetailUseCase implements IGetUserDetail {
  constructor(
    private readonly users: IUserRepository,
    private readonly addresses: IAddressRepository,
  ) {}

  async execute(userId: string): Promise<{ user: User; addresses: Address[] }> {
    const user = await this.users.findById(userId)
    if (!user) throw new UserNotFoundError()
    return { user, addresses: await this.addresses.listByUser(userId) }
  }
}
