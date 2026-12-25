import type { Courier } from '../../domain'

export class ShippingPresenter {
  static courier(courier: Courier) {
    const p = courier.toProps()
    return {
      id: p.id,
      name: p.name,
      trackingUrlTemplate: p.trackingUrlTemplate,
      isActive: p.isActive,
    }
  }
}
