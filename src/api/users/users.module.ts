import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'

import { GET_AUTH_PRINCIPAL, RESOLVE_LOGIN_USER } from './application'
import { ADDRESS_LOOKUP } from './application/address-lookup'
import { USER_NAMES } from './application/user-names'
import {
  ADDRESS_REPOSITORY,
  AddressRepository,
  ConfigUsersSettings,
  USER_REPOSITORY,
  USERS_SETTINGS,
  UserRepository,
  UsersUseCaseProviders,
} from './infrastructure'
import { DbAddressLookup } from './infrastructure/adapters/db-address-lookup.adapter'
import { DbUserNames } from './infrastructure/adapters/db-user-names.adapter'
import { AdminBootstrapJob, AdminUsersController, MeController } from './presentation'

@Module({
  imports: [DatabaseModule],
  controllers: [MeController, AdminUsersController],
  providers: [
    { provide: USER_REPOSITORY, useClass: UserRepository },
    { provide: ADDRESS_REPOSITORY, useClass: AddressRepository },
    { provide: ADDRESS_LOOKUP, useClass: DbAddressLookup },
    { provide: USER_NAMES, useClass: DbUserNames },
    { provide: USERS_SETTINGS, useClass: ConfigUsersSettings },
    ...UsersUseCaseProviders,
    AdminBootstrapJob,
  ],
  exports: [RESOLVE_LOGIN_USER, GET_AUTH_PRINCIPAL, ADDRESS_LOOKUP, USER_NAMES],
})
export class UsersModule {}
