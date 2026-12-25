import type { Brand, Category, VehicleModel } from '../entities'

export interface ListFilter {
  activeOnly: boolean
}

export interface ICategoryRepository {
  findById(id: string): Promise<Category | null>
  findBySlug(slug: string): Promise<Category | null>
  list(filter: ListFilter): Promise<Category[]>
  hasChildren(id: string): Promise<boolean>
  save(category: Category): Promise<void>
  delete(id: string): Promise<boolean>
}

export interface IBrandRepository {
  findById(id: string): Promise<Brand | null>
  findBySlug(slug: string): Promise<Brand | null>
  list(filter: ListFilter): Promise<Brand[]>
  save(brand: Brand): Promise<void>
  delete(id: string): Promise<boolean>
}

export interface IVehicleModelRepository {
  findById(id: string): Promise<VehicleModel | null>
  listByBrand(brandId: string, filter: ListFilter): Promise<VehicleModel[]>
  save(model: VehicleModel): Promise<void>
  delete(id: string): Promise<boolean>
}
