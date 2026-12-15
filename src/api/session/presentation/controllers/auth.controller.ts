import { Body, Controller, Get, Headers, Inject, Post, Req } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import type { FastifyRequest } from 'fastify'

import { ok } from '@common/api'
import type { AppConfig } from '@common/configuration'
import { Authenticated, Public, ReqUser } from '@common/decorator'
import { APP_CONFIG } from '@common/di'
import { AUTH_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_CSRF_TOKEN,
  type IGetCsrfToken,
  type ILogout,
  type ILogoutAll,
  type IRefreshSession,
  type IRequestOtp,
  type IVerifyOtp,
  LOGOUT,
  LOGOUT_ALL,
  REFRESH_SESSION,
  REQUEST_OTP,
  VERIFY_OTP,
} from '../../application'
import {
  type RequestOtpBody,
  RequestOtpSchema,
  type VerifyOtpBody,
  VerifyOtpSchema,
} from '../dto/session.schema'
import { SessionPresenter } from '../presenters/session.presenter'
import { clearedSessionCookies, REFRESH_COOKIE, sessionCookies } from '../session-cookies'

const requestPipe = new ZodValidationPipe(RequestOtpSchema)
const verifyPipe = new ZodValidationPipe(VerifyOtpSchema)

@Controller('auth')
export default class AuthController {
  constructor(
    @Inject(APP_CONFIG) private readonly config: AppConfig,
    @Inject(REQUEST_OTP) private readonly requestOtp: IRequestOtp,
    @Inject(VERIFY_OTP) private readonly verifyOtp: IVerifyOtp,
    @Inject(REFRESH_SESSION) private readonly refreshSession: IRefreshSession,
    @Inject(LOGOUT) private readonly logout: ILogout,
    @Inject(LOGOUT_ALL) private readonly logoutAll: ILogoutAll,
    @Inject(GET_CSRF_TOKEN) private readonly getCsrfToken: IGetCsrfToken,
  ) {}

  @Post('otp/request')
  @Public()
  @Throttle(AUTH_THROTTLE)
  async requestOtpController(@Body(requestPipe) body: RequestOtpBody) {
    const result = await this.requestOtp.execute(body)
    return ok('SESSION_OTP_REQUEST_SUCCESS', 'common.session.otpRequestSuccess', result)
  }

  @Post('otp/verify')
  @Public()
  @Throttle(AUTH_THROTTLE)
  async verifyOtpController(
    @Body(verifyPipe) body: VerifyOtpBody,
    @Headers('user-agent') userAgent?: string,
  ) {
    const issued = await this.verifyOtp.execute(body, userAgent ?? null)
    return ok(
      'SESSION_LOGIN_SUCCESS',
      'common.session.loginSuccess',
      SessionPresenter.issued(issued),
      {
        cookies: sessionCookies(this.config, issued),
      },
    )
  }

  @Post('refresh')
  @Public()
  @Throttle(AUTH_THROTTLE)
  async refreshController(@Req() request: FastifyRequest) {
    const issued = await this.refreshSession.execute(request.cookies?.[REFRESH_COOKIE])
    return ok(
      'SESSION_REFRESH_SUCCESS',
      'common.session.refreshSuccess',
      SessionPresenter.issued(issued),
      { cookies: sessionCookies(this.config, issued) },
    )
  }

  @Post('logout')
  @Public()
  async logoutController(@Req() request: FastifyRequest) {
    await this.logout.execute(request.cookies?.[REFRESH_COOKIE])
    return ok(
      'SESSION_LOGOUT_SUCCESS',
      'common.session.logoutSuccess',
      {},
      { cookies: clearedSessionCookies(this.config) },
    )
  }

  @Post('logout-all')
  @Authenticated()
  async logoutAllController(@ReqUser() actor: AuthUser) {
    await this.logoutAll.execute(actor.id)
    return ok(
      'SESSION_LOGOUT_ALL_SUCCESS',
      'common.session.logoutAllSuccess',
      {},
      { cookies: clearedSessionCookies(this.config) },
    )
  }

  @Get('csrf')
  @Authenticated()
  csrfController(@ReqUser() actor: AuthUser) {
    return ok('SESSION_CSRF_SUCCESS', 'common.session.csrfSuccess', {
      csrfToken: this.getCsrfToken.execute(actor.sessionId),
    })
  }
}
