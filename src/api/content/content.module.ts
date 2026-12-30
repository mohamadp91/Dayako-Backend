import { Module } from '@nestjs/common'

import { DatabaseModule } from '@common/db'
import { StorageModule } from '@common/storage'

import { GET_MESSAGE_STATS } from './application'
import {
  BLOCK_REPOSITORY,
  BlockRepository,
  CONTENT_SETTINGS,
  ConfigContentSettings,
  ContentUseCaseProviders,
  MESSAGE_REPOSITORY,
  MessageRepository,
  PAGE_REPOSITORY,
  PageRepository,
  POST_CATEGORY_REPOSITORY,
  POST_REPOSITORY,
  PostCategoryRepository,
  PostRepository,
} from './infrastructure'
import {
  AdminBlogController,
  AdminContentController,
  AdminMessagesController,
  BlogController,
  ContactController,
  PublicContentController,
} from './presentation'
@Module({
  imports: [DatabaseModule, StorageModule],
  controllers: [
    PublicContentController,
    ContactController,
    AdminContentController,
    AdminMessagesController,
    BlogController,
    AdminBlogController,
  ],
  providers: [
    { provide: BLOCK_REPOSITORY, useClass: BlockRepository },
    { provide: PAGE_REPOSITORY, useClass: PageRepository },
    { provide: MESSAGE_REPOSITORY, useClass: MessageRepository },
    { provide: POST_REPOSITORY, useClass: PostRepository },
    { provide: POST_CATEGORY_REPOSITORY, useClass: PostCategoryRepository },
    { provide: CONTENT_SETTINGS, useClass: ConfigContentSettings },
    ...ContentUseCaseProviders,
  ],
  exports: [GET_MESSAGE_STATS],
})
export class ContentModule {}
