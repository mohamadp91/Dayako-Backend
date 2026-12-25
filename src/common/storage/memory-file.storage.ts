import type {
  IFileStorage,
  PresignedUpload,
  PresignUploadInput,
  StoredObject,
} from './file-storage.interface'

export class MemoryFileStorage implements IFileStorage {
  private readonly objects = new Map<string, Uint8Array>()

  async presignUpload(input: PresignUploadInput): Promise<PresignedUpload> {
    return {
      url: this.publicUrl(input.key),
      method: 'PUT',
      headers: { 'content-type': input.contentType },
      expiresAt: new Date(Date.now() + input.expiresInSeconds * 1000),
    }
  }

  put(key: string, bytes: Uint8Array): void {
    this.objects.set(key, bytes)
  }

  has(key: string): boolean {
    return this.objects.has(key)
  }

  async inspect(key: string): Promise<StoredObject | null> {
    const bytes = this.objects.get(key)
    return bytes ? { sizeBytes: bytes.length, head: bytes.slice(0, 16) } : null
  }

  async delete(key: string): Promise<void> {
    this.objects.delete(key)
  }

  publicUrl(key: string): string {
    return `http://storage.local/${key}`
  }
}
