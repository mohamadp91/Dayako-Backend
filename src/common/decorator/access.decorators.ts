import { SetMetadata } from '@nestjs/common'

export const ACCESS_POLICY_KEY = 'access-policy'

export type AccessPolicy =
  { kind: 'public' } | { kind: 'authenticated' } | { kind: 'staff'; roles: readonly string[] }

export const Public = () =>
  SetMetadata(ACCESS_POLICY_KEY, { kind: 'public' } satisfies AccessPolicy)

export const Authenticated = () =>
  SetMetadata(ACCESS_POLICY_KEY, { kind: 'authenticated' } satisfies AccessPolicy)

export const Staff = (...roles: string[]) =>
  SetMetadata(ACCESS_POLICY_KEY, { kind: 'staff', roles } satisfies AccessPolicy)

export const AdminOnly = () => Staff()
