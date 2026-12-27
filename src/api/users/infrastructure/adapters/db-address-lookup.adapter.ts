import { Inject, Injectable } from '@nestjs/common'
import { and, eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { AddressSnapshot, IAddressLookup } from '../../application/address-lookup'
import * as schema from '../models'

@Injectable()
export class DbAddressLookup implements IAddressLookup {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async findOwned(userId: string, addressId: string): Promise<AddressSnapshot | null> {
    const a = schema.usersAddresses
    const [row] = await this.db
      .select({
        recipientName: a.recipientName,
        recipientMobile: a.recipientMobile,
        province: a.province,
        city: a.city,
        addressLine: a.addressLine,
        postalCode: a.postalCode,
      })
      .from(a)
      .where(and(eq(a.id, addressId), eq(a.userId, userId)))
      .limit(1)
    return row ?? null
  }
}
