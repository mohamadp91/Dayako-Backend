export interface PresignUploadInput {
  key: string
  contentType: string
  sizeBytes: number
  expiresInSeconds: number
}

export interface PresignedUpload {
  url: string
  method: 'PUT'
  headers: Record<string, string>
  expiresAt: Date
}

export interface StoredObject {
  sizeBytes: number
  head: Uint8Array
}

export interface IFileStorage {
  presignUpload(input: PresignUploadInput): Promise<PresignedUpload>
  inspect(key: string): Promise<StoredObject | null>
  delete(key: string): Promise<void>
  publicUrl(key: string): string
}
