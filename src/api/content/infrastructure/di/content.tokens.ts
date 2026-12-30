import { createToken } from '@common/di'

import type { IContentSettings } from '../../application'
import type {
  IBlockRepository,
  IMessageRepository,
  IPageRepository,
  IPostCategoryRepository,
  IPostRepository,
} from '../../domain'
export const BLOCK_REPOSITORY = createToken<IBlockRepository>('CONTENT_BLOCK_REPOSITORY')
export const PAGE_REPOSITORY = createToken<IPageRepository>('CONTENT_PAGE_REPOSITORY')
export const MESSAGE_REPOSITORY = createToken<IMessageRepository>('CONTENT_MESSAGE_REPOSITORY')
export const CONTENT_SETTINGS = createToken<IContentSettings>('CONTENT_SETTINGS')
export const POST_REPOSITORY = createToken<IPostRepository>('CONTENT_POST_REPOSITORY')
export const POST_CATEGORY_REPOSITORY = createToken<IPostCategoryRepository>(
  'CONTENT_POST_CATEGORY_REPOSITORY',
)
