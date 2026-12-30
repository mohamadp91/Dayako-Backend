import { Controller, Get, Inject, Param, Query } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_PUBLIC_POST,
  type IGetPublicPost,
  type IListPostCategories,
  type IListPublicPosts,
  LIST_POST_CATEGORIES,
  LIST_PUBLIC_POSTS,
} from '../../application'
import { PostSlugParamSchema, type PublicPostsQuery, PublicPostsQuerySchema } from '../dto'
import { BlogPresenter } from '../presenters'

const slugPipe = new ZodValidationPipe(PostSlugParamSchema)
const queryPipe = new ZodValidationPipe(PublicPostsQuerySchema)

@Controller('blog')
@Throttle(PUBLIC_READ_THROTTLE)
export default class BlogController {
  constructor(
    @Inject(LIST_POST_CATEGORIES) private readonly listCategories: IListPostCategories,
    @Inject(LIST_PUBLIC_POSTS) private readonly listPosts: IListPublicPosts,
    @Inject(GET_PUBLIC_POST) private readonly getPost: IGetPublicPost,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)

  @Get('categories')
  @Public()
  async categoriesController() {
    const items = await this.listCategories.execute({ activeOnly: true })
    return ok('CONTENT_POST_CATEGORY_LIST_SUCCESS', 'common.content.postCategoryListSuccess', {
      items: items.map(BlogPresenter.publicCategory),
    })
  }

  @Get('posts')
  @Public()
  async postsController(@Query(queryPipe) query: PublicPostsQuery) {
    const result = await this.listPosts.execute(
      { categorySlug: query.category },
      { page: query.page, pageSize: query.pageSize },
    )
    return ok('CONTENT_POST_LIST_SUCCESS', 'common.content.postListSuccess', {
      items: result.items.map((item) => BlogPresenter.card(item, this.imageUrl)),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    })
  }

  @Get('posts/:slug')
  @Public()
  async postController(@Param('slug', slugPipe) slug: string) {
    const view = await this.getPost.execute(slug)
    return ok(
      'CONTENT_POST_SUCCESS',
      'common.content.postSuccess',
      BlogPresenter.detail(view, this.imageUrl),
    )
  }
}
