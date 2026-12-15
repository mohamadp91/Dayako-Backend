import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { Injectable } from '@nestjs/common'

import type { IHashGenerator } from './crypto.interfaces'

@Injectable()
export class NodeHashGenerator implements IHashGenerator {
  randomToken(bytes = 32): string {
    return randomBytes(bytes).toString('base64url')
  }

  randomDigits(length: number): string {
    return String(randomInt(0, 10 ** length)).padStart(length, '0')
  }

  sha256(value: string): string {
    return createHash('sha256').update(value).digest('hex')
  }

  hmacSha256(secret: string, value: string): string {
    return createHmac('sha256', secret).update(value).digest('hex')
  }

  safeEqual(a: string, b: string): boolean {
    const left = Buffer.from(a)
    const right = Buffer.from(b)
    return left.length === right.length && timingSafeEqual(left, right)
  }
}
