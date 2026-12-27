import { type CommissionOrderRow, goodsOf } from '../domain'
import { dayKey } from './tehran-time'
export interface CommissionReportDay {
  date: string
  orders: number
  onlineOrders: number
  codOrders: number
  goods: number
  commission: number
}
export interface CommissionReport {
  days: CommissionReportDay[]
  totals: Omit<CommissionReportDay, 'date'>
}
export function buildReport(rows: CommissionOrderRow[]): CommissionReport {
  const byDay = new Map<string, CommissionReportDay>()
  const totals = { orders: 0, onlineOrders: 0, codOrders: 0, goods: 0, commission: 0 }
  for (const row of rows) {
    const at = row.paidAt ?? row.deliveredAt
    if (!at) continue
    const date = dayKey(at)
    const day = byDay.get(date) ?? {
      date,
      orders: 0,
      onlineOrders: 0,
      codOrders: 0,
      goods: 0,
      commission: 0,
    }
    const goods = goodsOf(row)
    for (const target of [day, totals]) {
      target.orders++
      if (row.method === 'online') target.onlineOrders++
      else target.codOrders++
      target.goods += goods
      target.commission += row.commission
    }
    byDay.set(date, day)
  }
  return { days: [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)), totals }
}
