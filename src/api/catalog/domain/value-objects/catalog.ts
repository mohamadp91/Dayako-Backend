export const MIN_VEHICLE_YEAR = 1300
export const MAX_VEHICLE_YEAR = 1500

export interface CategoryProps {
  id: string
  parentId: string | null
  slug: string
  name: string
  imageKey: string | null
  position: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface BrandProps {
  id: string
  slug: string
  name: string
  imageKey: string | null
  position: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface VehicleModelProps {
  id: string
  brandId: string
  slug: string
  name: string
  yearFrom: number
  yearTo: number | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export type CatalogImageTarget = 'category' | 'brand'
