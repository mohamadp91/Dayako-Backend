import { randomUUID } from 'node:crypto'

import { type IFileStorage, IMAGE_TYPES, type PresignedUpload } from '@common/storage'

import { InvalidContentImageError } from '../../../domain'
import { CONTENT_PREFIX } from '../../content-images'
import type { IPresignContentImage } from '../../interfaces'
import type { IContentSettings } from '../../ports'
export default class PresignContentImageUseCase implements IPresignContentImage {
  constructor(
    private readonly storage: IFileStorage,
    private readonly settings: IContentSettings,
  ) {}
  async execute(command: {
    contentType: string
    sizeBytes: number
  }): Promise<PresignedUpload & { key: string }> {
    const extension = IMAGE_TYPES[command.contentType as keyof typeof IMAGE_TYPES]
    if (!extension || command.sizeBytes > this.settings.maxImageBytes())
      throw new InvalidContentImageError()
    const key = `${CONTENT_PREFIX}${randomUUID()}.${extension}`
    const upload = await this.storage.presignUpload({
      key,
      contentType: command.contentType,
      sizeBytes: command.sizeBytes,
      expiresInSeconds: this.settings.uploadUrlTtlSeconds(),
    })
    return { ...upload, key }
  }
}
