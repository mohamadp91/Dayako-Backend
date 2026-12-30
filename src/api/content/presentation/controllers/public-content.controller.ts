import { Controller, Get, Inject, Param } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'

import { ok } from '@common/api'
import { Public } from '@common/decorator'
import { FILE_STORAGE } from '@common/di'
import { PUBLIC_READ_THROTTLE } from '@common/security'
import type { IFileStorage } from '@common/storage'
import { ZodValidationPipe } from '@common/validations'

import {
  GET_PUBLIC_PAGE,
  type IGetPublicPage,
  type IListPublicBlocks,
  type IListPublicPages,
  LIST_PUBLIC_BLOCKS,
  LIST_PUBLIC_PAGES,
} from '../../application'
import { SlugParamSchema } from '../dto'
import { ContentPresenter } from '../presenters'

const slugPipe = new ZodValidationPipe(SlugParamSchema)
@Controller()
@Throttle(PUBLIC_READ_THROTTLE)
export default class PublicContentController {
  constructor(
    @Inject(LIST_PUBLIC_BLOCKS) private readonly listBlocks: IListPublicBlocks,
    @Inject(LIST_PUBLIC_PAGES) private readonly listPages: IListPublicPages,
    @Inject(GET_PUBLIC_PAGE) private readonly getPage: IGetPublicPage,
    @Inject(FILE_STORAGE) private readonly storage: IFileStorage,
  ) {}
  private readonly imageUrl = (key: string): string => this.storage.publicUrl(key)
  @Get('content/home')
  @Public()
  async homeController() {
    const blocks = await this.listBlocks.execute(['hero', 'announcement'])
    return ok('CONTENT_HOME_SUCCESS', 'common.content.homeSuccess', {
      hero: blocks
        .filter((b) => b.kind === 'hero')
        .map((b) => ContentPresenter.hero(b, this.imageUrl)),
      announcements: blocks
        .filter((b) => b.kind === 'announcement')
        .map(ContentPresenter.announcement),
    })
  }
  @Get('content/faq')
  @Public()
  async faqController() {
    const blocks = await this.listBlocks.execute(['faq'])
    return ok('CONTENT_FAQ_SUCCESS', 'common.content.faqSuccess', {
      items: blocks.map(ContentPresenter.faq),
    })
  }
  @Get('pages')
  @Public()
  async pagesController() {
    const pages = await this.listPages.execute()
    return ok('CONTENT_PAGE_LIST_SUCCESS', 'common.content.pageListSuccess', {
      items: pages.map(ContentPresenter.pageLink),
    })
  }
  @Get('pages/:slug')
  @Public()
  async pageController(@Param('slug', slugPipe) slug: string) {
    return ok(
      'CONTENT_PAGE_SUCCESS',
      'common.content.pageSuccess',
      ContentPresenter.publicPage(await this.getPage.execute(slug)),
    )
  }
}
