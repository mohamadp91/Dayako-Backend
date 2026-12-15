import { Inject, Injectable } from '@nestjs/common'

import {
  GET_AUTH_PRINCIPAL,
  type IGetAuthPrincipal,
  type IResolveLoginUser,
  RESOLVE_LOGIN_USER,
} from '@api/users/application'

import type { IUsersGateway, LoginUser, SessionPrincipal } from '../../application'

@Injectable()
export class UsersModuleGateway implements IUsersGateway {
  constructor(
    @Inject(RESOLVE_LOGIN_USER) private readonly resolveLoginUser: IResolveLoginUser,
    @Inject(GET_AUTH_PRINCIPAL) private readonly getAuthPrincipal: IGetAuthPrincipal,
  ) {}

  async resolveLogin(mobile: string): Promise<LoginUser> {
    const principal = await this.resolveLoginUser.execute(mobile)
    return { id: principal.id, role: principal.role }
  }

  async getPrincipal(userId: string): Promise<SessionPrincipal | null> {
    const principal = await this.getAuthPrincipal.execute(userId)
    return principal ? { id: principal.id, role: principal.role, status: principal.status } : null
  }
}
