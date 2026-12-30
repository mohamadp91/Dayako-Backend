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
import { ReqUser, Staff } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { ADMIN_THROTTLE, type AuthUser } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  CHANGE_POST_STATUS,
  CREATE_POST,
  CREATE_POST_CATEGORY,
  DELETE_POST,
  DELETE_POST_CATEGORY,
  GET_POST,
  type IChangePostStatus,
  type ICreatePost,
  type ICreatePostCategory,
  type IDeletePost,
  type IDeletePostCategory,
  type IGetPost,
  type IListPostCategories,
  type IListPosts,
  type IUpdatePost,
  type IUpdatePostCategory,
  LIST_POST_CATEGORIES,
  LIST_POSTS,
  UPDATE_POST,
  UPDATE_POST_CATEGORY,
} from '../../application'
import {
  type CreatePostBody,
  type CreatePostCategoryBody,
  CreatePostCategorySchema,
  CreatePostSchema,
  IdParamSchema,
  type ListPostsQuery,
  ListPostsQuerySchema,
  type UpdatePostBody,
  type UpdatePostCategoryBody,
  UpdatePostCategorySchema,
  UpdatePostSchema,
} from '../dto'
import { BlogPresenter } from '../presenters'

const idPipe = new ZodValidationPipe(IdParamSchema)
const createCategoryPipe = new ZodValidationPipe(CreatePostCategorySchema)
const updateCategoryPipe = new ZodValidationPipe(UpdatePostCategorySchema)
const listPipe = new ZodValidationPipe(ListPostsQuerySchema)
const createPostPipe = new ZodValidationPipe(CreatePostSchema)
const updatePostPipe = new ZodValidationPipe(UpdatePostSchema)

@Controller('admin/blog')
@Throttle(ADMIN_THROTTLE)
export default class AdminBlogController {
  constructor(
    @Inject(LIST_POST_CATEGORIES) private readonly listCategories: IListPostCategories,
    @Inject(CREATE_POST_CATEGORY) private readonly createCategory: ICreatePostCategory,
    @Inject(UPDATE_POST_CATEGORY) private readonly updateCategory: IUpdatePostCategory,
    @Inject(DELETE_POST_CATEGORY) private readonly deleteCategory: IDeletePostCategory,
    @Inject(LIST_POSTS) private readonly listPosts: IListPosts,
    @Inject(GET_POST) private readonly getPost: IGetPost,
    @Inject(CREATE_POST) private readonly createPost: ICreatePost,
    @Inject(UPDATE_POST) private readonly updatePost: IUpdatePost,
    @Inject(DELETE_POST) private readonly deletePost: IDeletePost,
    @Inject(CHANGE_POST_STATUS) private readonly changeStatus: IChangePostStatus,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get('categories')
  @Staff('editor')
  async listCategoriesController() {
    const items = await this.listCategories.execute({ activeOnly: false })
    return ok(
      'CONTENT_ADMIN_POST_CATEGORY_LIST_SUCCESS',
      'common.content.postCategoryListSuccess',
      { items: items.map(BlogPresenter.adminCategory) },
    )
  }
  @Post('categories')
  @Staff('editor')
  async createCategoryController(@Body(createCategoryPipe) body: CreatePostCategoryBody) {
    const item = await this.createCategory.execute(body)
    return ok(
      'CONTENT_POST_CATEGORY_CREATE_SUCCESS',
      'common.content.postCategoryCreateSuccess',
      BlogPresenter.adminCategory(item),
      { status: HttpStatus.CREATED },
    )
  }
  @Patch('categories/:id')
  @Staff('editor')
  async updateCategoryController(
    @Param('id', idPipe) id: string,
    @Body(updateCategoryPipe) body: UpdatePostCategoryBody,
  ) {
    const item = await this.updateCategory.execute(id, body)
    return ok(
      'CONTENT_POST_CATEGORY_UPDATE_SUCCESS',
      'common.content.postCategoryUpdateSuccess',
      BlogPresenter.adminCategory(item),
    )
  }
  @Delete('categories/:id')
  @Staff('editor')
  async deleteCategoryController(@Param('id', idPipe) id: string) {
    await this.deleteCategory.execute(id)
    return ok(
      'CONTENT_POST_CATEGORY_DELETE_SUCCESS',
      'common.content.postCategoryDeleteSuccess',
      {},
    )
  }
  @Get('posts')
  @Staff('editor')
  async listPostsController(@Query(listPipe) query: ListPostsQuery) {
    const { page, pageSize, ...filter } = query
    const result = await this.listPosts.execute(filter, { page, pageSize })
    return ok('CONTENT_ADMIN_POST_LIST_SUCCESS', 'common.content.postListSuccess', {
      items: result.items.map((item) => BlogPresenter.adminPost(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }
  @Post('posts')
  @Staff('editor')
  async createPostController(
    @Body(createPostPipe) body: CreatePostBody,
    @ReqUser() actor: AuthUser,
  ) {
    const view = await this.createPost.execute({ ...body, authorId: actor.id })
    return ok(
      'CONTENT_POST_CREATE_SUCCESS',
      'common.content.postCreateSuccess',
      BlogPresenter.adminPost(view, this.imageUrl),
      { status: HttpStatus.CREATED },
    )
  }
  @Get('posts/:id')
  @Staff('editor')
  async getPostController(@Param('id', idPipe) id: string) {
    const view = await this.getPost.execute(id)
    return ok(
      'CONTENT_ADMIN_POST_SUCCESS',
      'common.content.postSuccess',
      BlogPresenter.adminPost(view, this.imageUrl),
    )
  }
  @Patch('posts/:id')
  @Staff('editor')
  async updatePostController(
    @Param('id', idPipe) id: string,
    @Body(updatePostPipe) body: UpdatePostBody,
  ) {
    const view = await this.updatePost.execute(id, body)
    return ok(
      'CONTENT_POST_UPDATE_SUCCESS',
      'common.content.postUpdateSuccess',
      BlogPresenter.adminPost(view, this.imageUrl),
    )
  }
  @Delete('posts/:id')
  @Staff('editor')
  async deletePostController(@Param('id', idPipe) id: string) {
    await this.deletePost.execute(id)
    return ok('CONTENT_POST_DELETE_SUCCESS', 'common.content.postDeleteSuccess', {})
  }
  @Post('posts/:id/publish')
  @Staff('editor')
  async publishController(@Param('id', idPipe) id: string) {
    const view = await this.changeStatus.execute(id, 'published')
    return ok(
      'CONTENT_POST_PUBLISH_SUCCESS',
      'common.content.postPublishSuccess',
      BlogPresenter.adminPost(view, this.imageUrl),
    )
  }
  @Post('posts/:id/unpublish')
  @Staff('editor')
  async unpublishController(@Param('id', idPipe) id: string) {
    const view = await this.changeStatus.execute(id, 'draft')
    return ok(
      'CONTENT_POST_UNPUBLISH_SUCCESS',
      'common.content.postUnpublishSuccess',
      BlogPresenter.adminPost(view, this.imageUrl),
    )
  }
}
