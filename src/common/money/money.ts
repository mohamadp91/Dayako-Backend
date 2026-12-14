const assertMoney = (value: number): number => {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError('Money must be a non-negative safe integer')
  }
  return value
}

export const tomanToRial = (toman: number): number => assertMoney(toman) * 10

export function rialToToman(rial: number): number {
  assertMoney(rial)
  if (rial % 10 !== 0) throw new RangeError('A rial amount must be a multiple of 10')
  return rial / 10
}
