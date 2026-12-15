import { AddressNotFoundError, type IAddressRepository } from '@api/users/domain'

import type { IDeleteMyAddress } from '../../interfaces'

export default class DeleteMyAddressUseCase implements IDeleteMyAddress {
  constructor(private readonly addresses: IAddressRepository) {}

  async execute(userId: string, addressId: string): Promise<void> {
    if (!(await this.addresses.delete(addressId, userId))) throw new AddressNotFoundError()
  }
}
