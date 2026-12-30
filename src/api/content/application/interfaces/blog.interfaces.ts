import type {
  Paged,
  PostCategoryInput,
  PostCategoryPatch,
  PostCategoryProps,
  PostFilter,
  PostInput,
  PostPatch,
  PostStatus,
  PostView,
} from '../../domain'

type Paging = { page: number; pageSize: number }
export interface IListPostCategories {
  execute(filter: { activeOnly: boolean }): Promise<PostCategoryProps[]>
}
export interface ICreatePostCategory {
  execute(command: PostCategoryInput): Promise<PostCategoryProps>
}
export interface IUpdatePostCategory {
  execute(id: string, patch: PostCategoryPatch): Promise<PostCategoryProps>
}
export interface IDeletePostCategory {
  execute(id: string): Promise<void>
}
export interface IListPublicPosts {
  execute(query: { categorySlug?: string }, paging: Paging): Promise<Paged<PostView>>
}
export interface IGetPublicPost {
  execute(slug: string): Promise<PostView>
}
export interface IListPosts {
  execute(filter: Omit<PostFilter, 'publicOnly'>, paging: Paging): Promise<Paged<PostView>>
}
export interface IGetPost {
  execute(id: string): Promise<PostView>
}
export interface ICreatePost {
  execute(command: PostInput): Promise<PostView>
}
export interface IUpdatePost {
  execute(id: string, patch: PostPatch): Promise<PostView>
}
export interface IDeletePost {
  execute(id: string): Promise<void>
}
export interface IChangePostStatus {
  execute(id: string, status: PostStatus): Promise<PostView>
}
