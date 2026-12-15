import type { IGetCsrfToken } from '../../interfaces'
import type { ICsrfTokens } from '../../ports'

export default class GetCsrfTokenUseCase implements IGetCsrfToken {
  constructor(private readonly csrf: ICsrfTokens) {}

  execute(sessionId: string): string {
    return this.csrf.issue(sessionId)
  }
}
