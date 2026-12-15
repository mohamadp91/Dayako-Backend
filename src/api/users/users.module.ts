import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'

import { GET_AUTH_PRINCIPAL, RESOLVE_LOGIN_USER } from './application'
import {
  ADDRESS_REPOSITORY,
  AddressRepository,
  ConfigUsersSettings,
  USER_REPOSITORY,
  USERS_SETTINGS,
  UserRepository,
  UsersUseCaseProviders,
} from './infrastructure'
import { AdminBootstrapJob, AdminUsersController, MeController } from './presentation'

@Module({
  imports: [DatabaseModule],
  controllers: [MeController, AdminUsersController],
  providers: [
    { provide: USER_REPOSITORY, useClass: UserRepository },
    { provide: ADDRESS_REPOSITORY, useClass: AddressRepository },
    { provide: USERS_SETTINGS, useClass: ConfigUsersSettings },
    ...UsersUseCaseProviders,
    AdminBootstrapJob,
  ],
  exports: [RESOLVE_LOGIN_USER, GET_AUTH_PRINCIPAL],
})
export class UsersModule {}
