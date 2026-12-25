import type { Brand, Category, GarageVehicleView, Paged, ProductCard } from '../../domain'

export interface SuggestResult {
  products: ProductCard[]
  categories: Category[]
  brands: Brand[]
}
export interface ISuggestProducts {
  execute(query: string): Promise<SuggestResult>
}
export interface IReindexSearch {
  execute(): Promise<{ updated: number }>
}
export interface IListMyFavorites {
  execute(userId: string, paging: { page: number; pageSize: number }): Promise<Paged<ProductCard>>
}
export interface IAddFavorite {
  execute(userId: string, productId: string): Promise<void>
}
export interface IRemoveFavorite {
  execute(userId: string, productId: string): Promise<void>
}
export interface IListMyVehicles {
  execute(userId: string): Promise<GarageVehicleView[]>
}
export interface IAddMyVehicle {
  execute(
    userId: string,
    command: { vehicleModelId: string; year: number; title?: string | null },
  ): Promise<GarageVehicleView>
}
export interface IUpdateMyVehicle {
  execute(
    userId: string,
    id: string,
    command: { year?: number; title?: string | null },
  ): Promise<GarageVehicleView>
}
export interface IRemoveMyVehicle {
  execute(userId: string, id: string): Promise<void>
}
