import {
  Address,
  AddressLimitReachedError,
  type IAddressRepository,
  MAX_ADDRESSES_PER_USER,
} from '@api/users/domain'

import type { AddressCommand, ICreateMyAddress } from '../../interfaces'

export default class CreateMyAddressUseCase implements ICreateMyAddress {
  constructor(private readonly addresses: IAddressRepository) {}

  async execute(userId: string, command: AddressCommand): Promise<Address> {
    const now = new Date()
    const existing = await this.addresses.countByUser(userId)
    if (existing >= MAX_ADDRESSES_PER_USER) throw new AddressLimitReachedError()

    const address = Address.create(
      { ...command, isDefault: command.isDefault ?? existing === 0 },
      userId,
      now,
    )
    await this.addresses.save(address)
    return address
  }
}
