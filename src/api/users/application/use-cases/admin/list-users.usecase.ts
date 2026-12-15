import type { IUserRepository, Paged, User, UserListFilter } from '@api/users/domain'

import type { IListUsers } from '../../interfaces'

export default class ListUsersUseCase implements IListUsers {
  constructor(private readonly users: IUserRepository) {}

  execute(
    filter: UserListFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<User>> {
    return this.users.list(filter, paging)
  }
}
