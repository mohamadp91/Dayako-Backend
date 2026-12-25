import { randomUUID } from 'node:crypto'
import { CreateBucketCommand, S3Client } from '@aws-sdk/client-s3'
import { describe, expect, it } from '@jest/globals'

import { S3FileStorage } from '@common/storage'

const endpoint = process.env.S3_TEST_ENDPOINT ?? process.env.S3_ENDPOINT
const run = endpoint ? describe : describe.skip

run('Storage: S3 adapter (integration)', () => {
  const credentials = {
    accessKeyId: process.env.S3_TEST_ACCESS_KEY ?? process.env.S3_ACCESS_KEY_ID ?? 'test',
    secretAccessKey: process.env.S3_TEST_SECRET_KEY ?? process.env.S3_SECRET_ACCESS_KEY ?? 'test',
  }
  const configuredBucket = process.env.S3_TEST_BUCKET ?? process.env.S3_BUCKET
  const config = {
    endpoint: endpoint ?? '',
    region: process.env.S3_TEST_REGION ?? process.env.S3_REGION ?? 'us-east-1',
    bucket: configuredBucket ?? `dayako-test-${Date.now()}`,
    publicUrl:
      process.env.S3_TEST_PUBLIC_URL ??
      process.env.S3_PUBLIC_URL ??
      'https://files.example.ir/dayako/',
    forcePathStyle:
      process.env.S3_TEST_FORCE_PATH_STYLE === undefined
        ? process.env.S3_FORCE_PATH_STYLE !== 'false'
        : process.env.S3_TEST_FORCE_PATH_STYLE !== 'false',
  }
  const storage = new S3FileStorage(config, credentials)
  const prefix = `integration/${randomUUID()}`
  const key = (name: string) => `${prefix}/${name}`
  const bytes = Uint8Array.from([
    0xff, 0xd8, 0xff, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  ])

  const upload = async (key: string, body: Uint8Array, declaredSize = body.length) => {
    const signed = await storage.presignUpload({
      key,
      contentType: 'image/jpeg',
      sizeBytes: declaredSize,
      expiresInSeconds: 60,
    })
    return fetch(signed.url, {
      method: signed.method,
      headers: signed.headers,
      body: Buffer.from(body),
    })
  }

  const createBucket = configuredBucket ? it.skip : it
  createBucket('creates the bucket', async () => {
    const client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: true,
      credentials,
    })
    await client.send(new CreateBucketCommand({ Bucket: config.bucket }))
  })

  it('takes an upload through a presigned address and reports its size and first bytes', async () => {
    expect((await upload(key('one.jpg'), bytes)).status).toBe(200)
    const object = await storage.inspect(key('one.jpg'))
    expect(object?.sizeBytes).toBe(bytes.length)
    expect(Array.from(object?.head ?? [])).toEqual(Array.from(bytes.slice(0, 16)))
  })

  it('reports a missing object as null', async () => {
    expect(await storage.inspect(key('missing.jpg'))).toBeNull()
  })

  it('deletes an object, and deleting a missing one is harmless', async () => {
    await storage.delete(key('one.jpg'))
    expect(await storage.inspect(key('one.jpg'))).toBeNull()
    await expect(storage.delete(key('one.jpg'))).resolves.toBeUndefined()
  })

  it('signs the content length and type into the upload address', async () => {
    const signed = await storage.presignUpload({
      key: key('signed.jpg'),
      contentType: 'image/jpeg',
      sizeBytes: 123,
      expiresInSeconds: 60,
    })
    const headers = new URL(signed.url).searchParams.get('X-Amz-SignedHeaders')?.split(';')
    expect(headers).toEqual(expect.arrayContaining(['content-length', 'content-type']))
  })

  const enforced = process.env.S3_TEST_ENFORCES_SIGNATURES === 'true' ? it : it.skip
  enforced('rejects an upload whose size differs from the signed size', async () => {
    const res = await upload(key('lie.jpg'), bytes, 5)
    if (res.ok) await storage.delete(key('lie.jpg'))
    expect(res.ok).toBe(false)
  })

  it('builds public URLs from the configured base', () => {
    expect(storage.publicUrl('categories/x.jpg')).toBe(
      'https://dayako.s3.ir-central1.arvanstorage.ir/categories/x.jpg',
    )
  })
})
