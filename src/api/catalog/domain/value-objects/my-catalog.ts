export const MAX_GARAGE_VEHICLES = 5
export const MAX_FAVORITES = 500

export interface GarageVehicle {
  id: string
  userId: string
  vehicleModelId: string
  year: number
  title: string | null
  createdAt: Date
}

export interface GarageVehicleView extends GarageVehicle {
  modelName: string
  brandId: string
  brandName: string
}

export type FavoriteAdd = 'added' | 'exists' | 'limit'
