import { randomUUID } from 'node:crypto'

import { InvalidYearRangeError } from '../errors'
import type { VehicleModelProps } from '../value-objects'

export interface VehicleModelInput {
  slug: string
  name: string
  yearFrom: number
  yearTo?: number | null
  isActive?: boolean
}

export class VehicleModel {
  private constructor(private readonly props: VehicleModelProps) {}

  static create(brandId: string, input: VehicleModelInput, now: Date = new Date()): VehicleModel {
    const model = new VehicleModel({
      id: randomUUID(),
      brandId,
      slug: input.slug,
      name: input.name,
      yearFrom: input.yearFrom,
      yearTo: input.yearTo ?? null,
      isActive: input.isActive ?? true,
      createdAt: now,
      updatedAt: now,
    })
    model.assertYearRange()
    return model
  }

  static restore(props: VehicleModelProps): VehicleModel {
    return new VehicleModel({ ...props })
  }

  toProps(): VehicleModelProps {
    return { ...this.props }
  }

  get id(): string {
    return this.props.id
  }

  update(patch: Partial<VehicleModelInput>, now: Date): void {
    const before = { ...this.props }
    Object.assign(this.props, patch, { updatedAt: now })
    try {
      this.assertYearRange()
    } catch (error) {
      Object.assign(this.props, before)
      throw error
    }
  }

  private assertYearRange(): void {
    const { yearFrom, yearTo } = this.props
    if (yearTo !== null && yearTo < yearFrom) throw new InvalidYearRangeError()
  }
}
