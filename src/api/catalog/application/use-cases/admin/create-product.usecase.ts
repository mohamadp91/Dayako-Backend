import {
  BrandNotFoundError,
  CategoryNotFoundError,
  type IBrandRepository,
  type ICategoryRepository,
  type IProductQueryRepository,
  type IProductRepository,
  type IVehicleModelRepository,
  Product,
  type ProductDetail,
  ProductNotFoundError,
  VehicleModelNotFoundError,
} from '../../../domain'
import type { CreateProductCommand, ICreateProduct } from '../../interfaces'
import type { ICatalogSettings } from '../../ports'
import { toDetail } from '../../product-detail'

export default class CreateProductUseCase implements ICreateProduct {
  constructor(
    private readonly products: IProductRepository,
    private readonly queries: IProductQueryRepository,
    private readonly categories: ICategoryRepository,
    private readonly brands: IBrandRepository,
    private readonly models: IVehicleModelRepository,
    private readonly settings: ICatalogSettings,
  ) {}
  async execute(command: CreateProductCommand): Promise<ProductDetail> {
    if (!(await this.categories.findById(command.categoryId))) throw new CategoryNotFoundError()
    if (command.brandId && !(await this.brands.findById(command.brandId)))
      throw new BrandNotFoundError()
    await this.assertModelsExist(command.fitments?.map((fitment) => fitment.vehicleModelId) ?? [])
    const product = Product.create(command)
    await this.products.save(product)
    const view = await this.queries.getView({ id: product.id }, { publicOnly: false })
    if (!view) throw new ProductNotFoundError()
    return toDetail(view, this.settings)
  }
  private async assertModelsExist(ids: string[]): Promise<void> {
    for (const id of new Set(ids))
      if (!(await this.models.findById(id))) throw new VehicleModelNotFoundError()
  }
}
