export const USER_ROLES = ['customer', 'admin', 'support', 'warehouse', 'editor'] as const
export type UserRole = (typeof USER_ROLES)[number]
export const STAFF_ROLES = ['admin', 'support', 'warehouse', 'editor'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]
export const USER_STATUSES = ['active', 'blocked'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export const MAX_ADDRESSES_PER_USER = 10

export interface UserProps {
  id: string
  mobile: string
  firstName: string | null
  lastName: string | null
  role: UserRole
  status: UserStatus
  internalNote: string | null
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface AddressProps {
  id: string
  userId: string
  title: string
  recipientName: string
  recipientMobile: string
  province: string
  city: string
  addressLine: string
  postalCode: string
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

export interface AuthPrincipal {
  id: string
  role: UserRole
  status: UserStatus
}

export interface UserListFilter {
  q?: string
  status?: UserStatus
  role?: UserRole
}

export interface Paged<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
