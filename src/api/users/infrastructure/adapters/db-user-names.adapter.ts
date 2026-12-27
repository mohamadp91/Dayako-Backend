import { Inject, Injectable } from '@nestjs/common'
import { eq } from 'drizzle-orm'

import type { Database } from '@common/db'
import { DATABASE } from '@common/di'

import type { IUserNames, UserNames } from '../../application/user-names'
import * as schema from '../models'

@Injectable()
export class DbUserNames implements IUserNames {
  constructor(@Inject(DATABASE) private readonly db: Database<typeof schema>) {}

  async find(userId: string): Promise<UserNames | null> {
    const u = schema.usersAccounts
    const [row] = await this.db
      .select({ firstName: u.firstName, lastName: u.lastName })
      .from(u)
      .where(eq(u.id, userId))
      .limit(1)
    return row ?? null
  }
}
