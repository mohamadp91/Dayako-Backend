import { Body, Controller, Delete, Get, Inject, Param, Patch, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { AdminOnly, ReqUser, Staff } from '@common/decorator'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import { ZodValidationPipe } from '@common/validations'

import {
  DELETE_MESSAGE,
  GET_MESSAGE,
  type IDeleteMessage,
  type IGetMessage,
  type IListMessages,
  type IUpdateMessage,
  LIST_MESSAGES,
  UPDATE_MESSAGE,
} from '../../application'
import {
  IdParamSchema,
  type ListMessagesQuery,
  ListMessagesQuerySchema,
  type UpdateMessageBody,
  UpdateMessageSchema,
} from '../dto'
import { ContentPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listPipe = new ZodValidationPipe(ListMessagesQuerySchema)
const updatePipe = new ZodValidationPipe(UpdateMessageSchema)
@Controller('admin/content/messages')
@Throttle(ADMIN_THROTTLE)
export default class AdminMessagesController {
  constructor(
    @Inject(LIST_MESSAGES) private readonly listMessages: IListMessages,
    @Inject(GET_MESSAGE) private readonly getMessage: IGetMessage,
    @Inject(UPDATE_MESSAGE) private readonly updateMessage: IUpdateMessage,
    @Inject(DELETE_MESSAGE) private readonly deleteMessage: IDeleteMessage,
  ) {}
  @Get()
  @Staff('support')
  async listController(@Query(listPipe) query: ListMessagesQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listMessages.execute(filter, { page, pageSize })
    return ok('CONTENT_MESSAGE_LIST_SUCCESS', 'common.content.messageListSuccess', {
      items: result.items.map(ContentPresenter.message),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Get(':id')
  @Staff('support')
  async getController(@Param('id', idPipe) id: string) {
    return ok(
      'CONTENT_MESSAGE_SUCCESS',
      'common.content.messageSuccess',
      ContentPresenter.message(await this.getMessage.execute(id)),
    )
  }
  @Patch(':id')
  @Staff('support')
  async updateController(
    @Param('id', idPipe) id: string,
    @Body(updatePipe) body: UpdateMessageBody,
    @ReqUser() actor: AuthUser,
  ) {
    return ok(
      'CONTENT_MESSAGE_UPDATE_SUCCESS',
      'common.content.messageUpdateSuccess',
      ContentPresenter.message(await this.updateMessage.execute(id, body, actor.id)),
    )
  }
  @Delete(':id')
  @AdminOnly()
  async deleteController(@Param('id', idPipe) id: string) {
    await this.deleteMessage.execute(id)
    return ok('CONTENT_MESSAGE_DELETE_SUCCESS', 'common.content.messageDeleteSuccess', {})
  }
}
