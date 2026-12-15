import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  CREATE_STAFF,
  GET_USER_DETAIL,
  type ICreateStaff,
  type IGetUserDetail,
  type IListUsers,
  type ISetUserNote,
  type ISetUserRole,
  type ISetUserStatus,
  LIST_USERS,
  SET_USER_NOTE,
  SET_USER_ROLE,
  SET_USER_STATUS,
} from '../../application'
import {
  type CreateStaffBody,
  CreateStaffSchema,
  IdParamSchema,
  type ListUsersQuery,
  ListUsersQuerySchema,
  SetNoteSchema,
  SetRoleSchema,
  SetStatusSchema,
} from '../dto/users.schema'
import { UsersPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const queryPipe = new ZodValidationPipe(ListUsersQuerySchema)
const statusPipe = new ZodValidationPipe(SetStatusSchema)
const rolePipe = new ZodValidationPipe(SetRoleSchema)
const notePipe = new ZodValidationPipe(SetNoteSchema)
const staffPipe = new ZodValidationPipe(CreateStaffSchema)

@Controller('admin')
@Throttle(ADMIN_THROTTLE)
export default class AdminUsersController {
  constructor(
    @Inject(LIST_USERS) private readonly listUsers: IListUsers,
    @Inject(GET_USER_DETAIL) private readonly getUserDetail: IGetUserDetail,
    @Inject(SET_USER_STATUS) private readonly setUserStatus: ISetUserStatus,
    @Inject(SET_USER_ROLE) private readonly setUserRole: ISetUserRole,
    @Inject(SET_USER_NOTE) private readonly setUserNote: ISetUserNote,
    @Inject(CREATE_STAFF) private readonly createStaff: ICreateStaff,
  ) {}

  @Get('users')
  @AdminOnly()
  async listUsersController(@Query(queryPipe) query: ListUsersQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listUsers.execute(filter, { page, pageSize })
    return ok(
      'USERS_ADMIN_LIST_SUCCESS',
      'common.users.adminListSuccess',
      UsersPresenter.paged(result),
    )
  }

  @Get('users/:id')
  @AdminOnly()
  async getUserController(@Param('id', idPipe) id: string) {
    const { user, addresses } = await this.getUserDetail.execute(id)
    return ok(
      'USERS_ADMIN_DETAIL_SUCCESS',
      'common.users.adminDetailSuccess',
      UsersPresenter.adminDetail(user, addresses),
    )
  }

  @Patch('users/:id/status')
  @AdminOnly()
  async setStatusController(
    @Param('id', idPipe) id: string,
    @Body(statusPipe) body: { status: 'active' | 'blocked' },
    @ReqUser() actor: AuthUser,
  ) {
    const user = await this.setUserStatus.execute(id, body.status, actor.id)
    return ok(
      'USERS_STATUS_UPDATE_SUCCESS',
      'common.users.statusUpdateSuccess',
      UsersPresenter.user(user),
    )
  }

  @Patch('users/:id/role')
  @AdminOnly()
  async setRoleController(
    @Param('id', idPipe) id: string,
    @Body(rolePipe) body: { role: 'customer' | 'admin' | 'support' | 'warehouse' | 'editor' },
    @ReqUser() actor: AuthUser,
  ) {
    const user = await this.setUserRole.execute(id, body.role, actor.id)
    return ok(
      'USERS_ROLE_UPDATE_SUCCESS',
      'common.users.roleUpdateSuccess',
      UsersPresenter.user(user),
    )
  }

  @Put('users/:id/note')
  @AdminOnly()
  async setNoteController(
    @Param('id', idPipe) id: string,
    @Body(notePipe) body: { note: string | null },
    @ReqUser() actor: AuthUser,
  ) {
    const user = await this.setUserNote.execute(id, body.note, actor.id)
    return ok(
      'USERS_NOTE_UPDATE_SUCCESS',
      'common.users.noteUpdateSuccess',
      UsersPresenter.user(user),
    )
  }

  @Post('staff')
  @AdminOnly()
  async createStaffController(@Body(staffPipe) body: CreateStaffBody, @ReqUser() actor: AuthUser) {
    const user = await this.createStaff.execute(body, actor.id)
    return ok(
      'USERS_STAFF_CREATE_SUCCESS',
      'common.users.staffCreateSuccess',
      UsersPresenter.user(user),
      { status: HttpStatus.CREATED },
    )
  }
}
