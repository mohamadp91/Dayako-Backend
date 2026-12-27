import { Inject, Injectable } from '@nestjs/common'

import { ADDRESS_LOOKUP, type IAddressLookup } from '@api/users/application/address-lookup'

import type { IAddressBook } from '../../application'
import type { AddressSnapshot } from '../../domain'

@Injectable()
export class UsersAddressAdapter implements IAddressBook {
  constructor(@Inject(ADDRESS_LOOKUP) private readonly lookup: IAddressLookup) {}
  findOwned(userId: string, addressId: string): Promise<AddressSnapshot | null> {
    return this.lookup.findOwned(userId, addressId)
  }
}
