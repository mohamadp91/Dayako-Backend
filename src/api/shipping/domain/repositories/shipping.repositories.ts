import type { Courier } from '../entities'
import type { ShipmentInfo, ShipmentProps } from '../value-objects'

export interface ICourierRepository {
  findById(id: string): Promise<Courier | null>
  list(filter: { activeOnly: boolean }): Promise<Courier[]>
  save(courier: Courier): Promise<void>
  delete(id: string): Promise<boolean>
}
export interface IShipmentRepository {
  add(shipment: ShipmentProps): Promise<void>
  findInfoByOrderId(orderId: string): Promise<ShipmentInfo | null>
  removeByOrderId(orderId: string): Promise<boolean>
}
