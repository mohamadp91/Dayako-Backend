import type { PresignedUpload } from '@common/storage'

import type {
  BlockInput,
  BlockKind,
  BlockPatch,
  BlockProps,
  MessageFilter,
  MessageProps,
  MessageStatus,
  MessageTopic,
  Paged,
  PageInput,
  PagePatch,
  PageProps,
} from '../../domain'

export interface IListPublicBlocks {
  execute(kinds: BlockKind[]): Promise<BlockProps[]>
}
export interface IListBlocks {
  execute(kind?: BlockKind): Promise<BlockProps[]>
}
export interface IGetBlock {
  execute(id: string): Promise<BlockProps>
}
export interface ICreateBlock {
  execute(command: BlockInput): Promise<BlockProps>
}
export interface IUpdateBlock {
  execute(id: string, patch: BlockPatch): Promise<BlockProps>
}
export interface IDeleteBlock {
  execute(id: string): Promise<void>
}
export interface IPresignContentImage {
  execute(command: {
    contentType: string
    sizeBytes: number
  }): Promise<PresignedUpload & { key: string }>
}
export interface IListPublicPages {
  execute(): Promise<Pick<PageProps, 'slug' | 'title'>[]>
}
export interface IGetPublicPage {
  execute(slug: string): Promise<PageProps>
}
export interface IListPages {
  execute(): Promise<PageProps[]>
}
export interface IGetPage {
  execute(id: string): Promise<PageProps>
}
export interface ICreatePage {
  execute(command: PageInput): Promise<PageProps>
}
export interface IUpdatePage {
  execute(id: string, patch: PagePatch): Promise<PageProps>
}
export interface IDeletePage {
  execute(id: string): Promise<void>
}
export interface SubmitMessageCommand {
  name: string
  mobile?: string | null
  email?: string | null
  topic: MessageTopic
  orderCode?: string | null
  message: string
}
export interface ISubmitMessage {
  execute(command: SubmitMessageCommand): Promise<void>
}
export interface IListMessages {
  execute(
    filter: MessageFilter,
    paging: { page: number; pageSize: number },
  ): Promise<Paged<MessageProps>>
}
export interface IGetMessage {
  execute(id: string): Promise<MessageProps>
}
export interface IUpdateMessage {
  execute(
    id: string,
    change: { status?: MessageStatus; adminNote?: string | null },
    actorId: string,
  ): Promise<MessageProps>
}
export interface IDeleteMessage {
  execute(id: string): Promise<void>
}
export interface IGetMessageStats {
  execute(): Promise<{ newMessages: number }>
}
