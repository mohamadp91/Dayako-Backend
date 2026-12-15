import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'

import { UsersModule } from '@api/users/users.module'
import { DatabaseModule } from '@common/db'
import { CryptoModule } from '@common/security'
import { SenderModule } from '@common/sender'

import {
  ACCESS_TOKENS,
  ConfigSessionSettings,
  CSRF_TOKENS,
  HmacCsrfTokens,
  HmacOtpHasher,
  JwtAccessTokens,
  OTP_CHALLENGE_REPOSITORY,
  OTP_HASHER,
  OTP_SENDER,
  OtpChallengeRepository,
  RandomRefreshTokens,
  REFRESH_TOKENS,
  SESSION_REPOSITORY,
  SESSION_SETTINGS,
  SessionRepository,
  SessionUseCaseProviders,
  SmsOtpSender,
  USERS_GATEWAY,
  UsersModuleGateway,
} from './infrastructure'
import { AccessGuard, AuthController } from './presentation'

@Module({
  imports: [DatabaseModule, CryptoModule, SenderModule, UsersModule],
  controllers: [AuthController],
  providers: [
    { provide: OTP_CHALLENGE_REPOSITORY, useClass: OtpChallengeRepository },
    { provide: SESSION_REPOSITORY, useClass: SessionRepository },
    { provide: OTP_HASHER, useClass: HmacOtpHasher },
    { provide: OTP_SENDER, useClass: SmsOtpSender },
    { provide: ACCESS_TOKENS, useClass: JwtAccessTokens },
    { provide: CSRF_TOKENS, useClass: HmacCsrfTokens },
    { provide: REFRESH_TOKENS, useClass: RandomRefreshTokens },
    { provide: USERS_GATEWAY, useClass: UsersModuleGateway },
    { provide: SESSION_SETTINGS, useClass: ConfigSessionSettings },
    ...SessionUseCaseProviders,
    { provide: APP_GUARD, useClass: AccessGuard },
  ],
})
export class SessionModule {}
