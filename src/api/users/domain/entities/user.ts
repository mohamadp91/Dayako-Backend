import { randomUUID } from 'node:crypto'

import type { AuthPrincipal, UserProps, UserRole, UserStatus } from '../value-objects'

export class User {
  private constructor(private readonly props: UserProps) {}

  static register(
    input: { mobile: string; role?: UserRole; firstName?: string; lastName?: string },
    now: Date = new Date(),
  ): User {
    return new User({
      id: randomUUID(),
      mobile: input.mobile,
      firstName: input.firstName?.slice(0, 50) ?? null,
      lastName: input.lastName?.slice(0, 50) ?? null,
      role: input.role ?? 'customer',
      status: 'active',
      internalNote: null,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    })
  }

  static restore(props: UserProps): User {
    return new User({ ...props })
  }

  toProps(): UserProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  get mobile(): string {
    return this.props.mobile
  }

  get role(): UserRole {
    return this.props.role
  }

  get status(): UserStatus {
    return this.props.status
  }

  isBlocked(): boolean {
    return this.props.status === 'blocked'
  }

  toPrincipal(): AuthPrincipal {
    return { id: this.props.id, role: this.props.role, status: this.props.status }
  }

  recordLogin(now: Date): void {
    this.props.lastLoginAt = now
    this.props.updatedAt = now
  }

  updateProfile(input: { firstName: string; lastName: string }, now: Date): void {
    this.props.firstName = input.firstName.slice(0, 50)
    this.props.lastName = input.lastName.slice(0, 50)
    this.props.updatedAt = now
  }

  setStatus(status: UserStatus, now: Date): void {
    this.props.status = status
    this.props.updatedAt = now
  }

  changeRole(role: UserRole, now: Date): void {
    this.props.role = role
    this.props.updatedAt = now
  }

  setNote(note: string | null, now: Date): void {
    this.props.internalNote = note === null ? null : note.slice(0, 1000)
    this.props.updatedAt = now
  }
}
