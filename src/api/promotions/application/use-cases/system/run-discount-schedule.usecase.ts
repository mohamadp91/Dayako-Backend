import {
  applyChanges,
  type DiscountPlanItem,
  type ITimedDiscountRepository,
  planDiscount,
  restoreChanges,
} from '../../../domain'
import type { IRunDiscountSchedule } from '../../interfaces'
import type { ICatalogPrices } from '../../ports'

const BATCH = 50
export default class RunDiscountScheduleUseCase implements IRunDiscountSchedule {
  constructor(
    private readonly discounts: ITimedDiscountRepository,
    private readonly prices: ICatalogPrices,
  ) {}
  async execute(now = new Date()): Promise<{ started: number; ended: number }> {
    let started = 0,
      ended = 0
    for (const discount of await this.discounts.findDueToStart(now, BATCH)) {
      const props = discount.toProps()
      if (props.endsAt <= now) {
        if (await this.discounts.markEnded(props.id, now)) ended++
        continue
      }
      const plan = planDiscount(await this.prices.getPrices(props.productIds), props.percent)
      if (!(await this.discounts.claimStart(props.id, plan, now))) continue
      await this.apply(props.id, plan, now)
      started++
    }
    for (const discount of await this.discounts.findUnapplied(BATCH)) {
      const props = discount.toProps()
      await this.apply(props.id, props.plan, now)
    }
    for (const discount of await this.discounts.findDueToEnd(now, BATCH)) {
      const props = discount.toProps()
      await this.prices.setPrices(restoreChanges(props.plan))
      if (await this.discounts.markEnded(props.id, now)) ended++
    }
    return { started, ended }
  }
  private async apply(id: string, plan: DiscountPlanItem[], now: Date) {
    await this.prices.setPrices(applyChanges(plan))
    await this.discounts.markApplied(id, now)
  }
}
