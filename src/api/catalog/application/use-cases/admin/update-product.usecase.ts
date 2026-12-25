import {
  BrandNotFoundError,
  CategoryNotFoundError,
  type IBrandRepository,
  type ICategoryRepository,
  type IProductQueryRepository,
  type IProductRepository,
  type IVehicleModelRepository,
  type ProductDetail,
  ProductNotFoundError,
  VehicleModelNotFoundError,
} from '../../../domain'
import type { IUpdateProduct, ProductCommand } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toDetail } from '../../product-detail'

export default class UpdateProductUseCase implements IUpdateProduct {
  constructor(
    private readonly products: IProductRepository,
    private readonly queries: IProductQueryRepository,
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly models: IVehicleModelRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(id: string, command: Partial<ProductCommand>): Promise<ProductDetail> {
    const product = await this.products.findById(id)
    if (!product) throw new ProductNotFoundError()
    if (command.categoryId && !(await this.categories.findById(command.categoryId)))
      throw new CategoryNotFoundError()
    if (command.brandId && !(await this.brands.findById(command.brandId)))
      throw new BrandNotFoundError()
    for (const modelId of new Set(command.fitments?.map((fitment) => fitment.vehicleModelId))) {
      if (!(await this.models.findById(modelId))) throw new VehicleModelNotFoundError()
    }
    product.update(command, new Date())
    await this.products.save(product)
    const view = await this.queries.getView({ id }, { publicOnly: false })
    if (!view) throw new ProductNotFoundError()
    return toDetail(view, this.settings)
  }
}
