import type { RequestDetail } from '../../application'
import { isClosed, type ReplyProps, type RequestSummary, requestCode } from '../../domain'

const iso = (date: Date | null): string | null => (date ? date.toISOString() : null)

export class RequestsPresenter {
  static summary(item: RequestSummary) {
    return {
      id: item.id,
      code: requestCode(item.number),
      title: item.title,
      status: item.status,
      replyCount: item.replyCount,
      lastActivityAt: item.lastActivityAt.toISOString(),
      createdAt: item.createdAt.toISOString(),
    }
  }

  static adminSummary(item: RequestSummary) {
    return {
      ...RequestsPresenter.summary(item),
      awaitingStaff: item.awaitingStaff,
      hasProduct: item.productId !== null,
    }
  }

  /** What the customer sees of the conversation: "you" and "the shop", never a staff member's identity. */
  private static customerReply(reply: ReplyProps) {
    return {
      id: reply.id,
      from: reply.authorRole === 'customer' ? 'you' : 'shop',
      body: reply.body,
      at: reply.createdAt.toISOString(),
    }
  }

  static customerDetail(detail: RequestDetail) {
    const { request, replies } = detail.view
    return {
      id: request.id,
      code: requestCode(request.number),
      title: request.title,
      description: request.description,
      partNumber: request.partNumber,
      vehicle: request.vehicle,
      quantity: request.quantity,
      status: request.status,
      replies: replies.map((reply) => RequestsPresenter.customerReply(reply)),
      // Only once shoppers can see it: before that the product is the team's draft.
      product: detail.product ? { slug: detail.product.slug } : null,
      canReply: !isClosed(request.status),
      canCancel: !isClosed(request.status),
      createdAt: request.createdAt.toISOString(),
      lastActivityAt: request.lastActivityAt.toISOString(),
    }
  }

  static adminDetail(detail: RequestDetail) {
    const { request, replies } = detail.view
    return {
      id: request.id,
      code: requestCode(request.number),
      userId: request.userId,
      title: request.title,
      description: request.description,
      partNumber: request.partNumber,
      vehicle: request.vehicle,
      quantity: request.quantity,
      status: request.status,
      awaitingStaff: request.awaitingStaff,
      replies: replies.map((reply) => ({
        id: reply.id,
        from: reply.authorRole,
        authorId: reply.authorId,
        body: reply.body,
        internal: reply.internal,
        at: reply.createdAt.toISOString(),
      })),
      productId: request.productId,
      productSlug: detail.product?.slug ?? null,
      createdAt: request.createdAt.toISOString(),
      lastActivityAt: iso(request.lastActivityAt),
    }
  }
}
