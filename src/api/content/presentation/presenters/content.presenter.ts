import { type BlockProps, isLive, type MessageProps, type PageProps } from '../../domain'

type ImageUrl = (key: string) => string
const iso = (date: Date | null): string | null => date?.toISOString() ?? null
const link = (block: BlockProps) =>
  block.linkUrl ? { url: block.linkUrl, label: block.linkLabel } : null
export class ContentPresenter {
  static hero(block: BlockProps, imageUrl: ImageUrl) {
    return {
      id: block.id,
      title: block.title,
      subtitle: block.body,
      imageUrl: block.imageKey ? imageUrl(block.imageKey) : null,
      link: link(block),
    }
  }
  static announcement(block: BlockProps) {
    return { id: block.id, text: block.body, link: link(block) }
  }
  static faq(block: BlockProps) {
    return { id: block.id, question: block.title, answer: block.body }
  }
  static adminBlock(block: BlockProps, imageUrl: ImageUrl) {
    return {
      id: block.id,
      kind: block.kind,
      title: block.title,
      body: block.body,
      linkUrl: block.linkUrl,
      linkLabel: block.linkLabel,
      imageKey: block.imageKey,
      imageUrl: block.imageKey ? imageUrl(block.imageKey) : null,
      position: block.position,
      isActive: block.isActive,
      startsAt: iso(block.startsAt),
      endsAt: iso(block.endsAt),
      live: isLive(block, new Date()),
      createdAt: block.createdAt.toISOString(),
    }
  }
  static pageLink(page: Pick<PageProps, 'slug' | 'title'>) {
    return { slug: page.slug, title: page.title }
  }
  static publicPage(page: PageProps) {
    return {
      slug: page.slug,
      title: page.title,
      body: page.body,
      metaDescription: page.metaDescription,
      updatedAt: page.updatedAt.toISOString(),
    }
  }
  static adminPage(page: PageProps) {
    return {
      id: page.id,
      slug: page.slug,
      title: page.title,
      body: page.body,
      metaDescription: page.metaDescription,
      isPublished: page.isPublished,
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
    }
  }
  static message(message: MessageProps) {
    return {
      id: message.id,
      name: message.name,
      mobile: message.mobile,
      email: message.email,
      topic: message.topic,
      orderCode: message.orderCode,
      message: message.message,
      status: message.status,
      adminNote: message.adminNote,
      handledBy: message.handledBy,
      handledAt: iso(message.handledAt),
      createdAt: message.createdAt.toISOString(),
    }
  }
}
