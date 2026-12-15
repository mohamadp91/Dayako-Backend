import type { Address, User } from '../entities'
import type { Paged, UserListFilter } from '../value-objects'

export interface IUserRepository {
  findById(id: string): Promise<User | null>
  findByMobile(mobile: string): Promise<User | null>
  insertIfAbsent(user: User): Promise<boolean>
  save(user: User): Promise<void>
  hasActiveAdmin(): Promise<boolean>
  list(filter: UserListFilter, paging: { page: number; pageSize: number }): Promise<Paged<User>>
}

export interface IAddressRepository {
  findById(id: string): Promise<Address | null>
  listByUser(userId: string): Promise<Address[]>
  countByUser(userId: string): Promise<number>
  save(address: Address): Promise<void>
  delete(id: string, userId: string): Promise<boolean>
}
