import type {
  Address,
  AuthPrincipal,
  Paged,
  StaffRole,
  User,
  UserListFilter,
  UserRole,
  UserStatus,
} from '../../domain'

export interface AddressCommand {
  title: string
  recipientName: string
  recipientMobile: string
  province: string
  city: string
  addressLine: string
  postalCode: string
  isDefault?: boolean
}

export interface IGetMe {
  execute(userId: string): Promise<User>
}

export interface IUpdateMe {
  execute(userId: string, command: { firstName: string; lastName: string }): Promise<User>
}

export interface IListMyAddresses {
  execute(userId: string): Promise<Address[]>
}

export interface ICreateMyAddress {
  execute(userId: string, command: AddressCommand): Promise<Address>
}

export interface IUpdateMyAddress {
  execute(userId: string, addressId: string, command: Partial<AddressCommand>): Promise<Address>
}

export interface IDeleteMyAddress {
  execute(userId: string, addressId: string): Promise<void>
}

export interface IListUsers {
  execute(filter: UserListFilter, paging: { page: number; pageSize: number }): Promise<Paged<User>>
}

export interface IGetUserDetail {
  execute(userId: string): Promise<{ user: User; addresses: Address[] }>
}

export interface ISetUserStatus {
  execute(userId: string, status: UserStatus, actorId: string): Promise<User>
}

export interface ISetUserRole {
  execute(userId: string, role: UserRole, actorId: string): Promise<User>
}

export interface ISetUserNote {
  execute(userId: string, note: string | null, actorId: string): Promise<User>
}

export interface ICreateStaff {
  execute(
    command: { mobile: string; role: StaffRole; firstName?: string; lastName?: string },
    actorId: string,
  ): Promise<User>
}

export interface IResolveLoginUser {
  execute(mobile: string): Promise<AuthPrincipal>
}

export interface IGetAuthPrincipal {
  execute(userId: string): Promise<AuthPrincipal | null>
}

export interface IBootstrapAdmin {
  execute(): Promise<boolean>
}
