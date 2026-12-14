import { randomUUID } from 'node:crypto'

const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

export function resolveRequestId(header: string | string[] | undefined): string {
  const candidate = Array.isArray(header) ? header[0] : header
  return candidate && REQUEST_ID_PATTERN.test(candidate) ? candidate : randomUUID()
}
