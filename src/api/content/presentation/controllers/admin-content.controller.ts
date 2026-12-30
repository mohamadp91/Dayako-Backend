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
  CREATE_BLOCK,
  CREATE_PAGE,
  DELETE_BLOCK,
  DELETE_PAGE,
  GET_BLOCK,
  GET_PAGE,
  type ICreateBlock,
  type ICreatePage,
  type IDeleteBlock,
  type IDeletePage,
  type IGetBlock,
  type IGetPage,
  type IListBlocks,
  type IListPages,
  type IPresignContentImage,
  type IUpdateBlock,
  type IUpdatePage,
  LIST_BLOCKS,
  LIST_PAGES,
  PRESIGN_CONTENT_IMAGE,
  UPDATE_BLOCK,
  UPDATE_PAGE,
} from '../../application'
import {
  type CreateBlockBody,
  CreateBlockSchema,
  type CreatePageBody,
  CreatePageSchema,
  IdParamSchema,
  type ListBlocksQuery,
  ListBlocksQuerySchema,
  type PresignImageBody,
  PresignImageSchema,
  type UpdateBlockBody,
  UpdateBlockSchema,
  type UpdatePageBody,
  UpdatePageSchema,
} from '../dto'
import { ContentPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const listBlocksPipe = new ZodValidationPipe(ListBlocksQuerySchema)
const createBlockPipe = new ZodValidationPipe(CreateBlockSchema)
const updateBlockPipe = new ZodValidationPipe(UpdateBlockSchema)
const presignPipe = new ZodValidationPipe(PresignImageSchema)
const createPagePipe = new ZodValidationPipe(CreatePageSchema)
const updatePagePipe = new ZodValidationPipe(UpdatePageSchema)
@Controller('admin/content')
@Throttle(ADMIN_THROTTLE)
export default class AdminContentController {
  constructor(
    @Inject(LIST_BLOCKS) private readonly listBlocks: IListBlocks,
    @Inject(GET_BLOCK) private readonly getBlock: IGetBlock,
    @Inject(CREATE_BLOCK) private readonly createBlock: ICreateBlock,
    @Inject(UPDATE_BLOCK) private readonly updateBlock: IUpdateBlock,
    @Inject(DELETE_BLOCK) private readonly deleteBlock: IDeleteBlock,
    @Inject(PRESIGN_CONTENT_IMAGE) private readonly presignImage: IPresignContentImage,
    @Inject(LIST_PAGES) private readonly listPages: IListPages,
    @Inject(GET_PAGE) private readonly getPage: IGetPage,
    @Inject(CREATE_PAGE) private readonly createPage: ICreatePage,
    @Inject(UPDATE_PAGE) private readonly updatePage: IUpdatePage,
    @Inject(DELETE_PAGE) private readonly deletePage: IDeletePage,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)
  @Post('images/presign')
  @Staff('editor')
  async presignController(@Body(presignPipe) body: PresignImageBody) {
    return ok(
      'CONTENT_IMAGE_PRESIGN_SUCCESS',
      'common.content.imagePresignSuccess',
      await this.presignImage.execute(body),
    )
  }
  @Get('blocks')
  @Staff('editor')
  async listBlocksController(@Query(listBlocksPipe) query: ListBlocksQuery) {
    const items = await this.listBlocks.execute(query.kind)
    return ok('CONTENT_BLOCK_LIST_SUCCESS', 'common.content.blockListSuccess', {
      items: items.map((item) => ContentPresenter.adminBlock(item, this.imageUrl)),
    })
  }
  @Post('blocks')
  @Staff('editor')
  async createBlockController(@Body(createBlockPipe) body: CreateBlockBody) {
    const block = await this.createBlock.execute(body)
    return ok(
      'CONTENT_BLOCK_CREATE_SUCCESS',
      'common.content.blockCreateSuccess',
      ContentPresenter.adminBlock(block, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }
  @Get('blocks/:id')
  @Staff('editor')
  async getBlockController(@Param('id', idPipe) id: string) {
    return ok(
      'CONTENT_BLOCK_SUCCESS',
      'common.content.blockSuccess',
      ContentPresenter.adminBlock(await this.getBlock.execute(id), this.imageUrl),
    )
  }
  @Patch('blocks/:id')
  @Staff('editor')
  async updateBlockController(
    @Param('id', idPipe) id: string,
    @Body(updateBlockPipe) body: UpdateBlockBody,
  ) {
    return ok(
      'CONTENT_BLOCK_UPDATE_SUCCESS',
      'common.content.blockUpdateSuccess',
      ContentPresenter.adminBlock(await this.updateBlock.execute(id, body), this.imageUrl),
    )
  }
  @Delete('blocks/:id')
  @Staff('editor')
  async deleteBlockController(@Param('id', idPipe) id: string) {
    await this.deleteBlock.execute(id)
    return ok('CONTENT_BLOCK_DELETE_SUCCESS', 'common.content.blockDeleteSuccess', {})
  }
  @Get('pages')
  @Staff('editor')
  async listPagesController() {
    const items = await this.listPages.execute()
    return ok('CONTENT_ADMIN_PAGE_LIST_SUCCESS', 'common.content.pageListSuccess', {
      items: items.map(ContentPresenter.adminPage),
    })
  }
  @Post('pages')
  @Staff('editor')
  async createPageController(@Body(createPagePipe) body: CreatePageBody) {
    const page = await this.createPage.execute(body)
    return ok(
      'CONTENT_PAGE_CREATE_SUCCESS',
      'common.content.pageCreateSuccess',
      ContentPresenter.adminPage(page),
      { status: HttpStatus.CREATED },
    )
  }
  @Get('pages/:id')
  @Staff('editor')
  async getPageController(@Param('id', idPipe) id: string) {
    return ok(
      'CONTENT_ADMIN_PAGE_SUCCESS',
      'common.content.pageSuccess',
      ContentPresenter.adminPage(await this.getPage.execute(id)),
    )
  }
  @Patch('pages/:id')
  @Staff('editor')
  async updatePageController(
    @Param('id', idPipe) id: string,
    @Body(updatePagePipe) body: UpdatePageBody,
  ) {
    return ok(
      'CONTENT_PAGE_UPDATE_SUCCESS',
      'common.content.pageUpdateSuccess',
      ContentPresenter.adminPage(await this.updatePage.execute(id, body)),
    )
  }
  @Delete('pages/:id')
  @Staff('editor')
  async deletePageController(@Param('id', idPipe) id: string) {
    await this.deletePage.execute(id)
    return ok('CONTENT_PAGE_DELETE_SUCCESS', 'common.content.pageDeleteSuccess', {})
  }
}
