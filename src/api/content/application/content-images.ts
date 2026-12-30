import { type IFileStorage, matchesImageSignature } from '@common/storage'

import { InvalidContentImageError } from '../domain'
import type { IContentSettings } from './ports'

export const CONTENT_PREFIX = 'content/'
export const isContentImageKey = (key: string): boolean =>
  /^content\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(key)
export async function verifyContentImage(
  storage: IFileStorage,
  settings: IContentSettings,
  key: string,
): Promise<void> {
  if (!isContentImageKey(key)) throw new InvalidContentImageError()
  const object = await storage.inspect(key)
  if (!object) throw new InvalidContentImageError()
  if (object.sizeBytes > settings.maxImageBytes() || !matchesImageSignature(key, object.head)) {
    await storage.delete(key)
    throw new InvalidContentImageError()
  }
}
export const dropImage = async (storage: IFileStorage, key: string): Promise<void> => {
  await storage.delete(key).catch(() => undefined)
}
