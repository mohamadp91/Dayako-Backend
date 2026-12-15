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
} from '@nestjs/common'

import { ok } from '@common/api'
import { Authenticated, ReqUser } from '@common/decorator'
import type { AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CREATE_MY_ADDRESS,
  DELETE_MY_ADDRESS,
  GET_ME,
  type ICreateMyAddress,
  type IDeleteMyAddress,
  type IGetMe,
  type IListMyAddresses,
  type IUpdateMe,
  type IUpdateMyAddress,
  LIST_MY_ADDRESSES,
  UPDATE_ME,
  UPDATE_MY_ADDRESS,
} from '../../application'
import {
  type CreateAddressBody,
  CreateAddressSchema,
  IdParamSchema,
  type UpdateAddressBody,
  UpdateAddressSchema,
  type UpdateProfileBody,
  UpdateProfileSchema,
} from '../dto/users.schema'
import { UsersPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const profilePipe = new ZodValidationPipe(UpdateProfileSchema)
const createAddressPipe = new ZodValidationPipe(CreateAddressSchema)
const updateAddressPipe = new ZodValidationPipe(UpdateAddressSchema)

@Controller('me')
export default class MeController {
  constructor(
    @Inject(GET_ME) private readonly getMe: IGetMe,
    @Inject(UPDATE_ME) private readonly updateMe: IUpdateMe,
    @Inject(LIST_MY_ADDRESSES) private readonly listAddresses: IListMyAddresses,
    @Inject(CREATE_MY_ADDRESS) private readonly createAddress: ICreateMyAddress,
    @Inject(UPDATE_MY_ADDRESS) private readonly updateAddress: IUpdateMyAddress,
    @Inject(DELETE_MY_ADDRESS) private readonly deleteAddress: IDeleteMyAddress,
  ) {}

  @Get()
  @Authenticated()
  async getMeController(@ReqUser() actor: AuthUser) {
    const user = await this.getMe.execute(actor.id)
    return ok('USERS_ME_SUCCESS', 'common.users.meSuccess', UsersPresenter.user(user))
  }

  @Patch()
  @Authenticated()
  async updateMeController(@Body(profilePipe) body: UpdateProfileBody, @ReqUser() actor: AuthUser) {
    const user = await this.updateMe.execute(actor.id, body)
    return ok(
      'USERS_PROFILE_UPDATE_SUCCESS',
      'common.users.profileUpdateSuccess',
      UsersPresenter.user(user),
    )
  }

  @Get('addresses')
  @Authenticated()
  async listAddressesController(@ReqUser() actor: AuthUser) {
    const addresses = await this.listAddresses.execute(actor.id)
    return ok('USERS_ADDRESS_LIST_SUCCESS', 'common.users.addressListSuccess', {
      items: addresses.map((address) => UsersPresenter.address(address)),
    })
  }

  @Post('addresses')
  @Authenticated()
  async createAddressController(
    @Body(createAddressPipe) body: CreateAddressBody,
    @ReqUser() actor: AuthUser,
  ) {
    const address = await this.createAddress.execute(actor.id, body)
    return ok(
      'USERS_ADDRESS_CREATE_SUCCESS',
      'common.users.addressCreateSuccess',
      UsersPresenter.address(address),
      { status: HttpStatus.CREATED },
    )
  }

  @Patch('addresses/:id')
  @Authenticated()
  async updateAddressController(
    @Param('id', idPipe) id: string,
    @Body(updateAddressPipe) body: UpdateAddressBody,
    @ReqUser() actor: AuthUser,
  ) {
    const address = await this.updateAddress.execute(actor.id, id, body)
    return ok(
      'USERS_ADDRESS_UPDATE_SUCCESS',
      'common.users.addressUpdateSuccess',
      UsersPresenter.address(address),
    )
  }

  @Delete('addresses/:id')
  @Authenticated()
  async deleteAddressController(@Param('id', idPipe) id: string, @ReqUser() actor: AuthUser) {
    await this.deleteAddress.execute(actor.id, id)
    return ok('USERS_ADDRESS_DELETE_SUCCESS', 'common.users.addressDeleteSuccess', {})
  }
}
