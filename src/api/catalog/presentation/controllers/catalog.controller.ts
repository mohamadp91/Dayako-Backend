import { Controller, Get, Inject, Param } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_BRAND,
  GET_CATEGORY,
  type IGetBrand,
  type IGetCategory,
  type IListBrands,
  type IListCategories,
  type IListVehicleModels,
  LIST_BRANDS,
  LIST_CATEGORIES,
  LIST_VEHICLE_MODELS,
} from '../../application'
import { IdParamSchema, SlugParamSchema } from '../dto'
import { CatalogPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const slugPipe = new ZodValidationPipe(SlugParamSchema)
const ACTIVE = { activeOnly: true }

@Controller()
@Throttle(PUBLIC_READ_THROTTLE)
export default class CatalogController {
  constructor(
    @Inject(LIST_CATEGORIES) private readonly listCategories: IListCategories,
    @Inject(GET_CATEGORY) private readonly getCategory: IGetCategory,
    @Inject(LIST_BRANDS) private readonly listBrands: IListBrands,
    @Inject(GET_BRAND) private readonly getBrand: IGetBrand,
    @Inject(LIST_VEHICLE_MODELS) private readonly listModels: IListVehicleModels,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}

  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get('categories')
  @Public()
  async listCategoriesController() {
    const items = await this.listCategories.execute(ACTIVE)
    return ok('CATALOG_CATEGORY_LIST_SUCCESS', 'common.catalog.categoryListSuccess', {
      items: items.map((item) => CatalogPresenter.category(item, this.imageUrl)),
    })
  }

  @Get('categories/:slug')
  @Public()
  async getCategoryController(@Param('slug', slugPipe) slug: string) {
    const { category, children } = await this.getCategory.execute(slug)
    return ok(
      'CATALOG_CATEGORY_SUCCESS',
      'common.catalog.categorySuccess',
      CatalogPresenter.categoryDetail(category, children, this.imageUrl),
    )
  }

  @Get('brands')
  @Public()
  async listBrandsController() {
    const items = await this.listBrands.execute(ACTIVE)
    return ok('CATALOG_BRAND_LIST_SUCCESS', 'common.catalog.brandListSuccess', {
      items: items.map((item) => CatalogPresenter.brand(item, this.imageUrl)),
    })
  }

  @Get('brands/:slug')
  @Public()
  async getBrandController(@Param('slug', slugPipe) slug: string) {
    const brand = await this.getBrand.execute(slug)
    return ok(
      'CATALOG_BRAND_SUCCESS',
      'common.catalog.brandSuccess',
      CatalogPresenter.brand(brand, this.imageUrl),
    )
  }

  @Get('brands/:id/models')
  @Public()
  async listModelsController(@Param('id', idPipe) id: string) {
    const items = await this.listModels.execute(id, ACTIVE)
    return ok('CATALOG_MODEL_LIST_SUCCESS', 'common.catalog.modelListSuccess', {
      items: items.map((item) => CatalogPresenter.vehicleModel(item)),
    })
  }
}
