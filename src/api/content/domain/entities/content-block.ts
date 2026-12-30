import { randomUUID } from 'node:crypto'

import { InvalidBlockError } from '../errors'
import { type BlockKind, type BlockProps, isSafeLink } from '../value-objects'

export interface BlockInput {
  kind: BlockKind
  title?: string | null
  body?: string | null
  linkUrl?: string | null
  linkLabel?: string | null
  imageKey?: string | null
  position?: number
  isActive?: boolean
  startsAt?: Date | null
  endsAt?: Date | null
}
export type BlockPatch = Partial<Omit<BlockInput, 'kind'>>
const filled = (value: string | null): value is string => value !== null && value.trim().length > 0

function assertValid(p: BlockProps): void {
  let valid =
    Number.isInteger(p.position) &&
    p.position >= 0 &&
    p.position <= 9999 &&
    (p.linkUrl === null || isSafeLink(p.linkUrl)) &&
    (p.linkLabel === null || p.linkUrl !== null) &&
    (p.startsAt === null || p.endsAt === null || p.endsAt > p.startsAt)
  if (p.kind === 'hero') valid = valid && p.imageKey !== null
  if (p.kind === 'announcement')
    valid = valid && filled(p.body) && p.body.length <= 200 && p.imageKey === null
  if (p.kind === 'faq')
    valid = valid && filled(p.title) && filled(p.body) && p.imageKey === null && p.linkUrl === null
  if (!valid) throw new InvalidBlockError()
}

export class ContentBlock {
  private constructor(private readonly props: BlockProps) {}
  static create(input: BlockInput, now = new Date()): ContentBlock {
    const props: BlockProps = {
      id: randomUUID(),
      kind: input.kind,
      title: input.title ?? null,
      body: input.body ?? null,
      linkUrl: input.linkUrl ?? null,
      linkLabel: input.linkLabel ?? null,
      imageKey: input.imageKey ?? null,
      position: input.position ?? 0,
      isActive: input.isActive ?? true,
      startsAt: input.startsAt ?? null,
      endsAt: input.endsAt ?? null,
      createdAt: now,
      updatedAt: now,
    }
    assertValid(props)
    return new ContentBlock(props)
  }
  static restore(props: BlockProps): ContentBlock {
    return new ContentBlock({ ...props })
  }
  toProps(): BlockProps {
    return { ...this.props }
  }
  get id(): string {
    return this.props.id
  }
  get imageKey(): string | null {
    return this.props.imageKey
  }
  update(patch: BlockPatch, now: Date): void {
    const next = { ...this.props, ...patch, updatedAt: now }
    assertValid(next)
    Object.assign(this.props, next)
  }
}
