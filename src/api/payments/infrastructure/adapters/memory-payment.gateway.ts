import { randomUUID } from 'node:crypto'

import type {
  GatewayRequest,
  GatewayRequestResult,
  GatewayVerification,
  IPaymentGateway,
} from '../../application'

interface Entry {
  amount: number
  state: 'waiting' | 'approved' | 'declined'
  refId: string | null
}
export class MemoryPaymentGateway implements IPaymentGateway {
  readonly name = 'memory'
  private readonly entries = new Map<string, Entry>()
  private readonly breaks = new Set<'request' | 'verify'>()
  private receipts = 0
  async request(input: GatewayRequest): Promise<GatewayRequestResult> {
    if (this.breaks.delete('request')) throw new Error('The gateway is down')
    const authority = `MEM-${randomUUID()}`
    this.entries.set(authority, { amount: input.amount, state: 'waiting', refId: null })
    return { authority, redirectUrl: `https://gateway.local/pay/${authority}` }
  }
  async verify(input: { authority: string; amount: number }): Promise<GatewayVerification> {
    if (this.breaks.delete('verify')) throw new Error('The gateway is down')
    const entry = this.entries.get(input.authority)
    if (!entry || entry.state !== 'approved' || entry.amount !== input.amount)
      return { kind: 'not_paid' }
    const first = entry.refId === null
    if (first) entry.refId = `REF-${++this.receipts}`
    return {
      kind: first ? 'verified' : 'already_verified',
      refId: entry.refId ?? '',
      cardPan: '6037-99**-****-1234',
    }
  }
  approve(authority: string) {
    const entry = this.entries.get(authority)
    if (entry) entry.state = 'approved'
  }
  decline(authority: string) {
    const entry = this.entries.get(authority)
    if (entry) entry.state = 'declined'
  }
  breakNext(call: 'request' | 'verify') {
    this.breaks.add(call)
  }
  static authorityOf(redirectUrl: string) {
    return redirectUrl.slice(redirectUrl.lastIndexOf('/') + 1)
  }
}
