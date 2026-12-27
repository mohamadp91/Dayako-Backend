import { randomUUID } from 'node:crypto'

import type { IFileStorage, PresignedUpload } from '@common/storage'

import { InvalidReviewPhotoError } from '../../../domain'
import type { IPresignReviewPhoto } from '../../interfaces'
import { photoExtension, photoPrefix } from '../../photos'
import type { IReviewsSettings } from '../../ports'

export default class PresignReviewPhotoUseCase implements IPresignReviewPhoto {
  constructor(
    private readonly storage: IFileStorage,
    private readonly settings: IReviewsSettings,
  ) {}
  async execute(
    userId: string,
    command: { contentType: string; sizeBytes: number },
  ): Promise<PresignedUpload & { key: string }> {
    const extension = photoExtension(command.contentType)
    if (!extension || command.sizeBytes > this.settings.maxPhotoBytes())
      throw new InvalidReviewPhotoError()
    const key = `${photoPrefix(userId)}${randomUUID()}.${extension}`
    const upload = await this.storage.presignUpload({
      key,
      contentType: command.contentType,
      sizeBytes: command.sizeBytes,
      expiresInSeconds: this.settings.uploadUrlTtlSeconds(),
    })
    return { ...upload, key }
  }
}
