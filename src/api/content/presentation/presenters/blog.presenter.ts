import { excerptOf, type PostCategoryProps, type PostView, readingMinutes } from '../../domain'

type ImageUrl = (key: string) => string
const iso = (date: Date | null): string | null => (date ? date.toISOString() : null)

export class BlogPresenter {
  static publicCategory(category: PostCategoryProps) {
    return { slug: category.slug, name: category.name }
  }

  static adminCategory(category: PostCategoryProps) {
    return {
      id: category.id,
      slug: category.slug,
      name: category.name,
      position: category.position,
      isActive: category.isActive,
      createdAt: category.createdAt.toISOString(),
    }
  }

  static card(view: PostView, imageUrl: ImageUrl) {
    const { post, category } = view
    return {
      slug: post.slug,
      title: post.title,
      excerpt: excerptOf(post),
      coverImageUrl: post.coverImageKey ? imageUrl(post.coverImageKey) : null,
      category: category ? { slug: category.slug, name: category.name } : null,
      publishedAt: iso(post.publishedAt),
      readingMinutes: readingMinutes(post.body),
    }
  }

  static detail(view: PostView, imageUrl: ImageUrl) {
    return {
      ...BlogPresenter.card(view, imageUrl),
      body: view.post.body,
      metaDescription: view.post.metaDescription,
      updatedAt: view.post.updatedAt.toISOString(),
    }
  }

  static adminPost(view: PostView, imageUrl: ImageUrl) {
    const { post, category } = view
    return {
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      body: post.body,
      metaDescription: post.metaDescription,
      coverImageKey: post.coverImageKey,
      coverImageUrl: post.coverImageKey ? imageUrl(post.coverImageKey) : null,
      category: category ? { id: category.id, slug: category.slug, name: category.name } : null,
      status: post.status,
      publishedAt: iso(post.publishedAt),
      authorId: post.authorId,
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
    }
  }
}
