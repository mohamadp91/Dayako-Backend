import type { Address, IAddressRepository } from '@api/users/domain'

import type { IListMyAddresses } from '../../interfaces'

export default class ListMyAddressesUseCase implements IListMyAddresses {
  constructor(private readonly addresses: IAddressRepository) {}

  execute(userId: string): Promise<Address[]> {
    return this.addresses.listByUser(userId)
  }
}
