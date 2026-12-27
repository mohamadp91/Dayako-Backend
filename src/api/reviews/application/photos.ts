import { type IFileStorage, IMAGE_TYPES, matchesImageSignature } from '@common/storage'

import { InvalidReviewPhotoError, MAX_REVIEW_PHOTOS } from '../domain'
import type { IReviewsSettings } from './ports'

export const photoPrefix = (userId: string): string => `reviews/${userId}/`
export const isPhotoKeyOf = (userId: string, key: string): boolean =>
  key.startsWith(photoPrefix(userId)) &&
  /^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(key.slice(photoPrefix(userId).length))
export const photoExtension = (contentType: string): string | undefined =>
  IMAGE_TYPES[contentType as keyof typeof IMAGE_TYPES]

export async function verifyPhotos(
  storage: IFileStorage,
  settings: IReviewsSettings,
  userId: string,
  keys: string[],
  known: string[] = [],
): Promise<void> {
  if (keys.length > MAX_REVIEW_PHOTOS || new Set(keys).size !== keys.length)
    throw new InvalidReviewPhotoError()
  for (const key of keys) {
    if (known.includes(key)) continue
    if (!isPhotoKeyOf(userId, key)) throw new InvalidReviewPhotoError()
    const object = await storage.inspect(key)
    if (!object) throw new InvalidReviewPhotoError()
    if (object.sizeBytes > settings.maxPhotoBytes() || !matchesImageSignature(key, object.head)) {
      await storage.delete(key)
      throw new InvalidReviewPhotoError()
    }
  }
}
export async function deletePhotos(storage: IFileStorage, keys: string[]): Promise<void> {
  for (const key of keys) await storage.delete(key).catch(() => undefined)
}
