import type { Address, Paged, User } from '@api/users/domain'

const iso = (date: Date | null): string | null => (date ? date.toISOString() : null)
const mask = (mobile: string): string => `${mobile.slice(0, 4)} *** ${mobile.slice(-4)}`

export class UsersPresenter {
  static user(user: User) {
    const p = user.toProps()
    return {
      id: p.id,
      mobile: p.mobile,
      firstName: p.firstName,
      lastName: p.lastName,
      role: p.role,
      status: p.status,
      createdAt: p.createdAt.toISOString(),
    }
  }

  static address(address: Address) {
    const p = address.toProps()
    return {
      id: p.id,
      title: p.title,
      recipientName: p.recipientName,
      recipientMobile: p.recipientMobile,
      province: p.province,
      city: p.city,
      addressLine: p.addressLine,
      postalCode: p.postalCode,
      isDefault: p.isDefault,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }
  }

  static adminListItem(user: User) {
    const p = user.toProps()
    return {
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      mobile: mask(p.mobile),
      role: p.role,
      status: p.status,
      lastLoginAt: iso(p.lastLoginAt),
      createdAt: p.createdAt.toISOString(),
    }
  }

  static adminDetail(user: User, addresses: Address[]) {
    const p = user.toProps()
    return {
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      mobile: p.mobile,
      role: p.role,
      status: p.status,
      internalNote: p.internalNote,
      lastLoginAt: iso(p.lastLoginAt),
      createdAt: p.createdAt.toISOString(),
      addresses: addresses.map((address) => UsersPresenter.address(address)),
    }
  }

  static paged(page: Paged<User>) {
    return {
      items: page.items.map((user) => UsersPresenter.adminListItem(user)),
      total: page.total,
      page: page.page,
      pageSize: page.pageSize,
    }
  }
}
