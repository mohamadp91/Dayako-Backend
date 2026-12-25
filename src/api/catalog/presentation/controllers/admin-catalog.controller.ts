import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Staff } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { ADMIN_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  ATTACH_CATALOG_IMAGE,
  CREATE_BRAND,
  CREATE_CATEGORY,
  CREATE_VEHICLE_MODEL,
  DELETE_BRAND,
  DELETE_CATEGORY,
  DELETE_VEHICLE_MODEL,
  type IAttachCatalogImage,
  type ICreateBrand,
  type ICreateCategory,
  type ICreateVehicleModel,
  type IDeleteBrand,
  type IDeleteCategory,
  type IDeleteVehicleModel,
  type IListBrands,
  type IListCategories,
  type IListVehicleModels,
  type IPresignCatalogImage,
  type IUpdateBrand,
  type IUpdateCategory,
  type IUpdateVehicleModel,
  LIST_BRANDS,
  LIST_CATEGORIES,
  LIST_VEHICLE_MODELS,
  PRESIGN_CATALOG_IMAGE,
  UPDATE_BRAND,
  UPDATE_CATEGORY,
  UPDATE_VEHICLE_MODEL,
} from '../../application'
import {
  type AttachImageBody,
  AttachImageSchema,
  type CreateBrandBody,
  CreateBrandSchema,
  type CreateCategoryBody,
  CreateCategorySchema,
  type CreateVehicleModelBody,
  CreateVehicleModelSchema,
  IdParamSchema,
  ListVehicleModelsQuerySchema,
  type PresignImageBody,
  PresignImageSchema,
  type UpdateBrandBody,
  UpdateBrandSchema,
  type UpdateCategoryBody,
  UpdateCategorySchema,
  type UpdateVehicleModelBody,
  UpdateVehicleModelSchema,
} from '../dto'
import { CatalogPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const createCategoryPipe = new ZodValidationPipe(CreateCategorySchema)
const updateCategoryPipe = new ZodValidationPipe(UpdateCategorySchema)
const createBrandPipe = new ZodValidationPipe(CreateBrandSchema)
const updateBrandPipe = new ZodValidationPipe(UpdateBrandSchema)
const createModelPipe = new ZodValidationPipe(CreateVehicleModelSchema)
const updateModelPipe = new ZodValidationPipe(UpdateVehicleModelSchema)
const modelQueryPipe = new ZodValidationPipe(ListVehicleModelsQuerySchema)
const presignPipe = new ZodValidationPipe(PresignImageSchema)
const attachPipe = new ZodValidationPipe(AttachImageSchema)
const ALL = { activeOnly: false }

@Controller('admin/catalog')
@Throttle(ADMIN_THROTTLE)
export default class AdminCatalogController {
  constructor(
    @Inject(LIST_CATEGORIES) private readonly listCategories: IListCategories,
    @Inject(CREATE_CATEGORY) private readonly createCategory: ICreateCategory,
    @Inject(UPDATE_CATEGORY) private readonly updateCategory: IUpdateCategory,
    @Inject(DELETE_CATEGORY) private readonly deleteCategory: IDeleteCategory,
    @Inject(LIST_BRANDS) private readonly listBrands: IListBrands,
    @Inject(CREATE_BRAND) private readonly createBrand: ICreateBrand,
    @Inject(UPDATE_BRAND) private readonly updateBrand: IUpdateBrand,
    @Inject(DELETE_BRAND) private readonly deleteBrand: IDeleteBrand,
    @Inject(LIST_VEHICLE_MODELS) private readonly listModels: IListVehicleModels,
    @Inject(CREATE_VEHICLE_MODEL) private readonly createModel: ICreateVehicleModel,
    @Inject(UPDATE_VEHICLE_MODEL) private readonly updateModel: IUpdateVehicleModel,
    @Inject(DELETE_VEHICLE_MODEL) private readonly deleteModel: IDeleteVehicleModel,
    @Inject(PRESIGN_CATALOG_IMAGE) private readonly presignImage: IPresignCatalogImage,
    @Inject(ATTACH_CATALOG_IMAGE) private readonly attachImage: IAttachCatalogImage,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}

  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get('categories')
  @Staff('editor')
  async listCategoriesController() {
    const items = await this.listCategories.execute(ALL)
    return ok('CATALOG_ADMIN_CATEGORY_LIST_SUCCESS', 'common.catalog.categoryListSuccess', {
      items: items.map((item) => CatalogPresenter.category(item, this.imageUrl)),
    })
  }

  @Post('categories')
  @Staff('editor')
  async createCategoryController(@Body(createCategoryPipe) body: CreateCategoryBody) {
    const category = await this.createCategory.execute(body)
    return ok(
      'CATALOG_CATEGORY_CREATE_SUCCESS',
      'common.catalog.categoryCreateSuccess',
      CatalogPresenter.category(category, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch('categories/:id')
  @Staff('editor')
  async updateCategoryController(
    @Param('id', idPipe) id: string,
    @Body(updateCategoryPipe) body: UpdateCategoryBody,
  ) {
    const category = await this.updateCategory.execute(id, body)
    return ok(
      'CATALOG_CATEGORY_UPDATE_SUCCESS',
      'common.catalog.categoryUpdateSuccess',
      CatalogPresenter.category(category, this.imageUrl),
    )
  }

  @Delete('categories/:id')
  @Staff('editor')
  async deleteCategoryController(@Param('id', idPipe) id: string) {
    await this.deleteCategory.execute(id)
    return ok('CATALOG_CATEGORY_DELETE_SUCCESS', 'common.catalog.categoryDeleteSuccess', {})
  }

  @Post('categories/:id/image/presign')
  @Staff('editor')
  async presignCategoryImageController(
    @Param('id', idPipe) id: string,
    @Body(presignPipe) body: PresignImageBody,
  ) {
    const upload = await this.presignImage.execute('category', id, body)
    return ok('CATALOG_IMAGE_PRESIGN_SUCCESS', 'common.catalog.imagePresignSuccess', upload)
  }

  @Post('categories/:id/image/attach')
  @Staff('editor')
  async attachCategoryImageController(
    @Param('id', idPipe) id: string,
    @Body(attachPipe) body: AttachImageBody,
  ) {
    const { imageKey } = await this.attachImage.execute('category', id, body.key)
    return ok('CATALOG_IMAGE_ATTACH_SUCCESS', 'common.catalog.imageAttachSuccess', {
      imageUrl: this.imageUrl(imageKey),
    })
  }

  @Get('brands')
  @Staff('editor')
  async listBrandsController() {
    const items = await this.listBrands.execute(ALL)
    return ok('CATALOG_ADMIN_BRAND_LIST_SUCCESS', 'common.catalog.brandListSuccess', {
      items: items.map((item) => CatalogPresenter.brand(item, this.imageUrl)),
    })
  }

  @Post('brands')
  @Staff('editor')
  async createBrandController(@Body(createBrandPipe) body: CreateBrandBody) {
    const brand = await this.createBrand.execute(body)
    return ok(
      'CATALOG_BRAND_CREATE_SUCCESS',
      'common.catalog.brandCreateSuccess',
      CatalogPresenter.brand(brand, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch('brands/:id')
  @Staff('editor')
  async updateBrandController(
    @Param('id', idPipe) id: string,
    @Body(updateBrandPipe) body: UpdateBrandBody,
  ) {
    const brand = await this.updateBrand.execute(id, body)
    return ok(
      'CATALOG_BRAND_UPDATE_SUCCESS',
      'common.catalog.brandUpdateSuccess',
      CatalogPresenter.brand(brand, this.imageUrl),
    )
  }

  @Delete('brands/:id')
  @Staff('editor')
  async deleteBrandController(@Param('id', idPipe) id: string) {
    await this.deleteBrand.execute(id)
    return ok('CATALOG_BRAND_DELETE_SUCCESS', 'common.catalog.brandDeleteSuccess', {})
  }

  @Post('brands/:id/image/presign')
  @Staff('editor')
  async presignBrandImageController(
    @Param('id', idPipe) id: string,
    @Body(presignPipe) body: PresignImageBody,
  ) {
    const upload = await this.presignImage.execute('brand', id, body)
    return ok('CATALOG_IMAGE_PRESIGN_SUCCESS', 'common.catalog.imagePresignSuccess', upload)
  }

  @Post('brands/:id/image/attach')
  @Staff('editor')
  async attachBrandImageController(
    @Param('id', idPipe) id: string,
    @Body(attachPipe) body: AttachImageBody,
  ) {
    const { imageKey } = await this.attachImage.execute('brand', id, body.key)
    return ok('CATALOG_IMAGE_ATTACH_SUCCESS', 'common.catalog.imageAttachSuccess', {
      imageUrl: this.imageUrl(imageKey),
    })
  }

  @Get('vehicle-models')
  @Staff('editor')
  async listModelsController(@Query(modelQueryPipe) query: { brandId: string }) {
    const items = await this.listModels.execute(query.brandId, ALL)
    return ok('CATALOG_ADMIN_MODEL_LIST_SUCCESS', 'common.catalog.modelListSuccess', {
      items: items.map((item) => CatalogPresenter.vehicleModel(item)),
    })
  }

  @Post('vehicle-models')
  @Staff('editor')
  async createModelController(@Body(createModelPipe) body: CreateVehicleModelBody) {
    const model = await this.createModel.execute(body)
    return ok(
      'CATALOG_MODEL_CREATE_SUCCESS',
      'common.catalog.modelCreateSuccess',
      CatalogPresenter.vehicleModel(model),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch('vehicle-models/:id')
  @Staff('editor')
  async updateModelController(
    @Param('id', idPipe) id: string,
    @Body(updateModelPipe) body: UpdateVehicleModelBody,
  ) {
    const model = await this.updateModel.execute(id, body)
    return ok(
      'CATALOG_MODEL_UPDATE_SUCCESS',
      'common.catalog.modelUpdateSuccess',
      CatalogPresenter.vehicleModel(model),
    )
  }

  @Delete('vehicle-models/:id')
  @Staff('editor')
  async deleteModelController(@Param('id', idPipe) id: string) {
    await this.deleteModel.execute(id)
    return ok('CATALOG_MODEL_DELETE_SUCCESS', 'common.catalog.modelDeleteSuccess', {})
  }
}
