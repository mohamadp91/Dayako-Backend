import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

import type { S3Config } from '@common/configuration'

import type {
  IFileStorage,
  PresignedUpload,
  PresignUploadInput,
  StoredObject,
} from './file-storage.interface'

export interface S3Credentials {
  accessKeyId: string
  secretAccessKey: string
}

export class S3FileStorage implements IFileStorage {
  private readonly client: S3Client

  constructor(
    private readonly config: S3Config,
    credentials: S3Credentials,
  ) {
    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: config.forcePathStyle,
      credentials,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    })
  }

  async presignUpload(input: PresignUploadInput): Promise<PresignedUpload> {
    const command = new PutObjectCommand({
      Bucket: this.config.bucket,
      Key: input.key,
      ContentType: input.contentType,
      ContentLength: input.sizeBytes,
    })
    const url = await getSignedUrl(this.client, command, {
      expiresIn: input.expiresInSeconds,
      signableHeaders: new Set(['content-type', 'content-length']),
    })
    return {
      url,
      method: 'PUT',
      headers: { 'content-type': input.contentType },
      expiresAt: new Date(Date.now() + input.expiresInSeconds * 1000),
    }
  }

  async inspect(key: string): Promise<StoredObject | null> {
    try {
      const result = await this.client.send(
        new GetObjectCommand({ Bucket: this.config.bucket, Key: key, Range: 'bytes=0-15' }),
      )
      const head = (await result.Body?.transformToByteArray()) ?? new Uint8Array()
      const total = Number(result.ContentRange?.split('/')[1])
      return { sizeBytes: Number.isFinite(total) ? total : (result.ContentLength ?? 0), head }
    } catch (error) {
      if (error instanceof S3ServiceException) {
        const status = error.$metadata.httpStatusCode
        if (status === 404) return null
        if (status === 416) return { sizeBytes: 0, head: new Uint8Array() }
      }
      throw error
    }
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }))
  }

  publicUrl(key: string): string {
    return `${this.config.publicUrl.replace(/\/+$/, '')}/${key}`
  }
}
