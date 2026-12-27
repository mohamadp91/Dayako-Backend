export const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const
export type ImageContentType = keyof typeof IMAGE_TYPES

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0): boolean =>
  signature.every((byte, index) => bytes[offset + index] === byte)

/** Checks the file's own signature: the declared content type is only a claim by the client. */
export function matchesImageSignature(key: string, head: Uint8Array): boolean {
  if (key.endsWith('.jpg')) return startsWith(head, [0xff, 0xd8, 0xff])
  if (key.endsWith('.png')) return startsWith(head, [0x89, 0x50, 0x4e, 0x47])
  return startsWith(head, [0x52, 0x49, 0x46, 0x46]) && startsWith(head, [0x57, 0x45, 0x42, 0x50], 8)
}
