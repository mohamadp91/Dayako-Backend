import type { FavoriteAdd, GarageVehicle, GarageVehicleView } from '../value-objects'

export interface IFavoriteRepository {
  add(userId: string, productId: string, max: number): Promise<FavoriteAdd>
  remove(userId: string, productId: string): Promise<boolean>
}

export interface IGarageRepository {
  list(userId: string): Promise<GarageVehicleView[]>
  find(userId: string, id: string): Promise<GarageVehicleView | null>
  add(vehicle: GarageVehicle, max: number): Promise<boolean>
  update(
    userId: string,
    id: string,
    patch: { year?: number; title?: string | null },
  ): Promise<boolean>
  remove(userId: string, id: string): Promise<boolean>
}
