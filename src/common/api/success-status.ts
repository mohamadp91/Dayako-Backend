const statuses = new WeakMap<object, number>()

export function rememberSuccessStatus(request: object, status: number): void {
  statuses.set(request, status)
}

export function takeSuccessStatus(request: object): number | undefined {
  return statuses.get(request)
}
