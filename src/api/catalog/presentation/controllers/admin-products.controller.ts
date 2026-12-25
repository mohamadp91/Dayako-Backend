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
import { AdminOnly, Staff } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { ADMIN_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  ATTACH_PRODUCT_IMAGE,
  BULK_CHANGE_LABEL,
  BULK_CHANGE_PRICES,
  CHANGE_STOCK,
  CREATE_PRODUCT,
  DELETE_PRODUCT,
  DELETE_PRODUCT_IMAGE,
  GET_ADMIN_PRODUCT,
  HIDE_PRODUCT,
  type IAttachProductImage,
  type IBulkChangeLabel,
  type IBulkChangePrices,
  type IChangeStock,
  type ICreateProduct,
  type IDeleteProduct,
  type IDeleteProductImage,
  type IGetAdminProduct,
  type IHideProduct,
  type IListAdminProducts,
  type IPresignProductImage,
  type IPublishProduct,
  type IReindexSearch,
  type IUpdateProduct,
  LIST_ADMIN_PRODUCTS,
  PRESIGN_PRODUCT_IMAGE,
  PUBLISH_PRODUCT,
  REINDEX_SEARCH,
  UPDATE_PRODUCT,
} from '../../application'
import {
  type AttachImageBody,
  AttachImageSchema,
  type BulkLabelBody,
  BulkLabelSchema,
  type BulkPriceBody,
  BulkPriceSchema,
  type CreateProductBody,
  CreateProductSchema,
  IdParamSchema,
  type ListAdminProductsQuery,
  ListAdminProductsQuerySchema,
  type PresignImageBody,
  PresignImageSchema,
  type StockBody,
  StockSchema,
  type UpdateProductBody,
  UpdateProductSchema,
} from '../dto'
import { ProductPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListAdminProductsQuerySchema)
const createPipe = new ZodValidationPipe(CreateProductSchema)
const updatePipe = new ZodValidationPipe(UpdateProductSchema)
const bulkPricePipe = new ZodValidationPipe(BulkPriceSchema)
const bulkLabelPipe = new ZodValidationPipe(BulkLabelSchema)
const presignPipe = new ZodValidationPipe(PresignImageSchema)
const attachPipe = new ZodValidationPipe(AttachImageSchema)
const stockPipe = new ZodValidationPipe(StockSchema)

@Controller('admin/catalog/products')
@Throttle(ADMIN_THROTTLE)
export default class AdminProductsController {
  constructor(
    @Inject(LIST_ADMIN_PRODUCTS) private readonly listProducts: IListAdminProducts,
    @Inject(GET_ADMIN_PRODUCT) private readonly getProduct: IGetAdminProduct,
    @Inject(CREATE_PRODUCT) private readonly createProduct: ICreateProduct,
    @Inject(UPDATE_PRODUCT) private readonly updateProduct: IUpdateProduct,
    @Inject(DELETE_PRODUCT) private readonly deleteProduct: IDeleteProduct,
    @Inject(PUBLISH_PRODUCT) private readonly publishProduct: IPublishProduct,
    @Inject(HIDE_PRODUCT) private readonly hideProduct: IHideProduct,
    @Inject(BULK_CHANGE_PRICES) private readonly bulkPrices: IBulkChangePrices,
    @Inject(BULK_CHANGE_LABEL) private readonly bulkLabel: IBulkChangeLabel,
    @Inject(PRESIGN_PRODUCT_IMAGE) private readonly presignImage: IPresignProductImage,
    @Inject(ATTACH_PRODUCT_IMAGE) private readonly attachImage: IAttachProductImage,
    @Inject(DELETE_PRODUCT_IMAGE) private readonly deleteImage: IDeleteProductImage,
    @Inject(CHANGE_STOCK) private readonly changeStock: IChangeStock,
    @Inject(REINDEX_SEARCH) private readonly reindexSearch: IReindexSearch,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get()
  @Staff('editor', 'warehouse')
  async listController(@Query(listPipe) query: ListAdminProductsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listProducts.execute(filter, { page, pageSize })
    return ok('CATALOG_ADMIN_PRODUCT_LIST_SUCCESS', 'common.catalog.productListSuccess', {
      items: result.items.map((item) => ProductPresenter.adminCard(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Post()
  @Staff('editor')
  async createController(@Body(createPipe) body: CreateProductBody) {
    const detail = await this.createProduct.execute(body)
    return ok(
      'CATALOG_PRODUCT_CREATE_SUCCESS',
      'common.catalog.productCreateSuccess',
      ProductPresenter.adminDetail(detail, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }

  @Post('reindex-search')
  @AdminOnly()
  async reindexController() {
    const result = await this.reindexSearch.execute()
    return ok('CATALOG_SEARCH_REINDEX_SUCCESS', 'common.catalog.searchReindexSuccess', result)
  }

  @Post('bulk/price')
  @AdminOnly()
  async bulkPriceController(@Body(bulkPricePipe) body: BulkPriceBody) {
    const result = await this.bulkPrices.execute(body)
    return ok(
      'CATALOG_PRODUCT_BULK_PRICE_SUCCESS',
      'common.catalog.productBulkPriceSuccess',
      result,
    )
  }

  @Post('bulk/label')
  @Staff('editor')
  async bulkLabelController(@Body(bulkLabelPipe) body: BulkLabelBody) {
    const result = await this.bulkLabel.execute(body)
    return ok(
      'CATALOG_PRODUCT_BULK_LABEL_SUCCESS',
      'common.catalog.productBulkLabelSuccess',
      result,
    )
  }

  @Get(':id')
  @Staff('editor', 'warehouse')
  async getController(@Param('id', idPipe) id: string) {
    const detail = await this.getProduct.execute(id)
    return ok(
      'CATALOG_ADMIN_PRODUCT_SUCCESS',
      'common.catalog.productSuccess',
      ProductPresenter.adminDetail(detail, this.imageUrl),
    )
  }

  @Patch(':id')
  @Staff('editor')
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateProductBody,
  ) {
    const detail = await this.updateProduct.execute(id, body)
    return ok(
      'CATALOG_PRODUCT_UPDATE_SUCCESS',
      'common.catalog.productUpdateSuccess',
      ProductPresenter.adminDetail(detail, this.imageUrl),
    )
  }

  @Delete(':id')
  @Staff('editor')
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteProduct.execute(id)
    return ok('CATALOG_PRODUCT_DELETE_SUCCESS', 'common.catalog.productDeleteSuccess', {})
  }

  @Post(':id/publish')
  @Staff('editor')
  async publishController(@Param('id', idPipe) id: string) {
    const detail = await this.publishProduct.execute(id)
    return ok(
      'CATALOG_PRODUCT_PUBLISH_SUCCESS',
      'common.catalog.productPublishSuccess',
      ProductPresenter.adminDetail(detail, this.imageUrl),
    )
  }

  @Post(':id/hide')
  @Staff('editor')
  async hideController(@Param('id', idPipe) id: string) {
    const detail = await this.hideProduct.execute(id)
    return ok(
      'CATALOG_PRODUCT_HIDE_SUCCESS',
      'common.catalog.productHideSuccess',
      ProductPresenter.adminDetail(detail, this.imageUrl),
    )
  }

  @Post(':id/images/presign')
  @Staff('editor')
  async presignController(
    @Param('id', idPipe) id: string,
    @Body(presignPipe) body: PresignImageBody,
  ) {
    const upload = await this.presignImage.execute(id, body)
    return ok('CATALOG_IMAGE_PRESIGN_SUCCESS', 'common.catalog.imagePresignSuccess', upload)
  }

  @Post(':id/images/attach')
  @Staff('editor')
  async attachController(@Param('id', idPipe) id: string, @Body(attachPipe) body: AttachImageBody) {
    const image = await this.attachImage.execute(id, body.key)
    return ok(
      'CATALOG_IMAGE_ATTACH_SUCCESS',
      'common.catalog.imageAttachSuccess',
      { id: image.id, url: this.imageUrl(image.key) },
      { status: HttpStatus.CREATED },
    )
  }

  @Delete(':id/images/:imageId')
  @Staff('editor')
  async deleteImageController(
    @Param('id', idPipe) id: string,
    @Param('imageId', idPipe) imageId: string,
  ) {
    await this.deleteImage.execute(id, imageId)
    return ok('CATALOG_IMAGE_DELETE_SUCCESS', 'common.catalog.imageDeleteSuccess', {})
  }

  @Post(':id/stock')
  @Staff('editor', 'warehouse')
  async stockController(@Param('id', idPipe) id: string, @Body(stockPipe) body: StockBody) {
    const result = await this.changeStock.execute(id, body)
    return ok('CATALOG_STOCK_CHANGE_SUCCESS', 'common.catalog.stockChangeSuccess', result)
  }
}
