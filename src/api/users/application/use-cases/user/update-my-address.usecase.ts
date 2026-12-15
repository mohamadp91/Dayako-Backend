import { type Address, AddressNotFoundError, type IAddressRepository } from '@api/users/domain'

import type { AddressCommand, IUpdateMyAddress } from '../../interfaces'

export default class UpdateMyAddressUseCase implements IUpdateMyAddress {
  constructor(private readonly addresses: IAddressRepository) {}

  async execute(
    userId: string,
    addressId: string,
    command: Partial<AddressCommand>,
  ): Promise<Address> {
    const address = await this.addresses.findById(addressId)
    if (!address || address.userId !== userId) throw new AddressNotFoundError()
    address.update(command, new Date())
    await this.addresses.save(address)
    return address
  }
}
