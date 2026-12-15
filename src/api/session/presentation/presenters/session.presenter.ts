import type { IssuedSession } from '../../application'

export class SessionPresenter {
  static issued(issued: IssuedSession) {
    return {
      csrfToken: issued.csrfToken,
      accessTokenExpiresAt: issued.accessExpiresAt.toISOString(),
      refreshTokenExpiresAt: issued.refreshExpiresAt.toISOString(),
    }
  }
}
