import {
  CsrfInvalidError,
  type ISessionRepository,
  SessionUnauthorizedError,
} from '../../../domain'
import type { AuthenticatedUser, IAuthenticateRequest } from '../../interfaces'
import type { IAccessTokens, ICsrfTokens, IUsersGateway } from '../../ports'

export default class AuthenticateRequestUseCase implements IAuthenticateRequest {
  constructor(
    private readonly accessTokens: IAccessTokens,
    private readonly csrf: ICsrfTokens,
    private readonly sessions: ISessionRepository,
    private readonly users: IUsersGateway,
  ) {}

  async execute(input: {
    accessToken: string | undefined
    csrfToken: string | undefined
    requiresCsrf: boolean
  }): Promise<AuthenticatedUser> {
    const claims = input.accessToken ? this.accessTokens.verify(input.accessToken) : null
    if (!claims) throw new SessionUnauthorizedError()

    if (input.requiresCsrf && !this.csrf.verify(input.csrfToken, claims.sid)) {
      throw new CsrfInvalidError()
    }

    const session = await this.sessions.findActiveById(claims.sid, new Date())
    if (!session || session.userId !== claims.sub) throw new SessionUnauthorizedError()

    const principal = await this.users.getPrincipal(claims.sub)
    if (principal?.status !== 'active') throw new SessionUnauthorizedError()

    return { id: principal.id, role: principal.role, sessionId: session.id }
  }
}
