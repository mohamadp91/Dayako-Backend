import { type IRequestRepository, RequestNotFoundError } from '../../../domain'
import type { IDeleteRequest } from '../../interfaces'

export default class DeleteRequestUseCase implements IDeleteRequest {
  constructor(private readonly requests: IRequestRepository) {}

  async execute(id: string): Promise<void> {
    if (!(await this.requests.delete(id))) throw new RequestNotFoundError()
  }
}
