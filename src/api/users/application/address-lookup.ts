import { createToken } from '@common/di'

export interface AddressSnapshot {
  recipientName: string
  recipientMobile: string
  province: string
  city: string
  addressLine: string
  postalCode: string
}

export interface IAddressLookup {
  findOwned(userId: string, addressId: string): Promise<AddressSnapshot | null>
}

export const ADDRESS_LOOKUP = createToken<IAddressLookup>('USERS_ADDRESS_LOOKUP')
