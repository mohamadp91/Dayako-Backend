import type { PresignedUpload } from '@common/storage'

import type {
  Brand,
  BrandInput,
  CatalogImageTarget,
  Category,
  CategoryInput,
  ListFilter,
  VehicleModel,
  VehicleModelInput,
} from '../../domain'

export interface IListCategories {
  execute(filter: ListFilter): Promise<Category[]>
}
export interface IGetCategory {
  execute(slug: string): Promise<{ category: Category; children: Category[] }>
}
export interface ICreateCategory {
  execute(command: CategoryInput): Promise<Category>
}
export interface IUpdateCategory {
  execute(id: string, command: Partial<CategoryInput>): Promise<Category>
}
export interface IDeleteCategory {
  execute(id: string): Promise<void>
}
export interface IListBrands {
  execute(filter: ListFilter): Promise<Brand[]>
}
export interface IGetBrand {
  execute(slug: string): Promise<Brand>
}
export interface ICreateBrand {
  execute(command: BrandInput): Promise<Brand>
}
export interface IUpdateBrand {
  execute(id: string, command: Partial<BrandInput>): Promise<Brand>
}
export interface IDeleteBrand {
  execute(id: string): Promise<void>
}
export interface IListVehicleModels {
  execute(brandId: string, filter: ListFilter): Promise<VehicleModel[]>
}
export interface ICreateVehicleModel {
  execute(command: VehicleModelInput & { brandId: string }): Promise<VehicleModel>
}
export interface IUpdateVehicleModel {
  execute(id: string, command: Partial<VehicleModelInput>): Promise<VehicleModel>
}
export interface IDeleteVehicleModel {
  execute(id: string): Promise<void>
}
export interface IPresignCatalogImage {
  execute(
    target: CatalogImageTarget,
    id: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }>
}
export interface IAttachCatalogImage {
  execute(target: CatalogImageTarget, id: string, key: string): Promise<{ imageKey: string }>
}
