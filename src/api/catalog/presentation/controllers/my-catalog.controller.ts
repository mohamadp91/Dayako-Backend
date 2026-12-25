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

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import type { AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  ADD_FAVORITE,
  ADD_MY_VEHICLE,
  type IAddFavorite,
  type IAddMyVehicle,
  type IListMyFavorites,
  type IListMyVehicles,
  type IRemoveFavorite,
  type IRemoveMyVehicle,
  type IUpdateMyVehicle,
  LIST_MY_FAVORITES,
  LIST_MY_VEHICLES,
  REMOVE_FAVORITE,
  REMOVE_MY_VEHICLE,
  UPDATE_MY_VEHICLE,
} from '../../application'
import {
  type AddFavoriteBody,
  AddFavoriteSchema,
  type AddVehicleBody,
  AddVehicleSchema,
  IdParamSchema,
  type ListFavoritesQuery,
  ListFavoritesQuerySchema,
  type UpdateVehicleBody,
  UpdateVehicleSchema,
} from '../dto'
import { MyCatalogPresenter, ProductPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listFavoritesPipe = new ZodValidationPipe(ListFavoritesQuerySchema)
const addFavoritePipe = new ZodValidationPipe(AddFavoriteSchema)
const addVehiclePipe = new ZodValidationPipe(AddVehicleSchema)
const updateVehiclePipe = new ZodValidationPipe(UpdateVehicleSchema)

@Controller('me')
export default class MyCatalogController {
  constructor(
    @Inject(LIST_MY_FAVORITES) private readonly listFavorites: IListMyFavorites,
    @Inject(ADD_FAVORITE) private readonly addFavorite: IAddFavorite,
    @Inject(REMOVE_FAVORITE) private readonly removeFavorite: IRemoveFavorite,
    @Inject(LIST_MY_VEHICLES) private readonly listVehicles: IListMyVehicles,
    @Inject(ADD_MY_VEHICLE) private readonly addVehicle: IAddMyVehicle,
    @Inject(UPDATE_MY_VEHICLE) private readonly updateVehicle: IUpdateMyVehicle,
    @Inject(REMOVE_MY_VEHICLE) private readonly removeVehicle: IRemoveMyVehicle,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}

  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get('favorites')
  @Authenticated()
  async listFavoritesController(
    @Query(listFavoritesPipe) query: ListFavoritesQuery,
    @ReqUser() actor: AuthUser,
  ) {
    const result = await this.listFavorites.execute(actor.id, query)
    return ok('CATALOG_FAVORITE_LIST_SUCCESS', 'common.catalog.favoriteListSuccess', {
      items: result.items.map((item) => ProductPresenter.card(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Post('favorites')
  @Authenticated()
  async addFavoriteController(
    @Body(addFavoritePipe) body: AddFavoriteBody,
    @ReqUser() actor: AuthUser,
  ) {
    await this.addFavorite.execute(actor.id, body.productId)
    return ok('CATALOG_FAVORITE_ADD_SUCCESS', 'common.catalog.favoriteAddSuccess', {
      productId: body.productId,
    })
  }

  @Delete('favorites/:productId')
  @Authenticated()
  async removeFavoriteController(
    @Param('productId', idPipe) productId: string,
    @ReqUser() actor: AuthUser,
  ) {
    await this.removeFavorite.execute(actor.id, productId)
    return ok('CATALOG_FAVORITE_REMOVE_SUCCESS', 'common.catalog.favoriteRemoveSuccess', {})
  }

  @Get('vehicles')
  @Authenticated()
  async listVehiclesController(@ReqUser() actor: AuthUser) {
    const items = await this.listVehicles.execute(actor.id)
    return ok('CATALOG_VEHICLE_LIST_SUCCESS', 'common.catalog.vehicleListSuccess', {
      items: items.map(MyCatalogPresenter.vehicle),
    })
  }

  @Post('vehicles')
  @Authenticated()
  async addVehicleController(
    @Body(addVehiclePipe) body: AddVehicleBody,
    @ReqUser() actor: AuthUser,
  ) {
    const vehicle = await this.addVehicle.execute(actor.id, body)
    return ok(
      'CATALOG_VEHICLE_ADD_SUCCESS',
      'common.catalog.vehicleAddSuccess',
      MyCatalogPresenter.vehicle(vehicle),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch('vehicles/:id')
  @Authenticated()
  async updateVehicleController(
    @Param('id', idPipe) id: string,
    @Body(updateVehiclePipe) body: UpdateVehicleBody,
    @ReqUser() actor: AuthUser,
  ) {
    const vehicle = await this.updateVehicle.execute(actor.id, id, body)
    return ok(
      'CATALOG_VEHICLE_UPDATE_SUCCESS',
      'common.catalog.vehicleUpdateSuccess',
      MyCatalogPresenter.vehicle(vehicle),
    )
  }

  @Delete('vehicles/:id')
  @Authenticated()
  async removeVehicleController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    await this.removeVehicle.execute(actor.id, id)
    return ok('CATALOG_VEHICLE_REMOVE_SUCCESS', 'common.catalog.vehicleRemoveSuccess', {})
  }
}
