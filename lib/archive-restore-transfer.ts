// Chunk protocol v1, independent of the conversation archive's on-disk version.
export const ARCHIVE_TRANSFER_MAX_BYTES = 16 * 1024 * 1024
export const ARCHIVE_TRANSFER_CHUNK_BYTES = 2 * 1024 * 1024
export const ARCHIVE_TRANSFER_MAX_CHUNKS = ARCHIVE_TRANSFER_MAX_BYTES / ARCHIVE_TRANSFER_CHUNK_BYTES

const IV_BYTES = 12
const TAG_BYTES = 16
const KEY_BYTES = 32
export const ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES = IV_BYTES + TAG_BYTES

export interface ArchiveTransferManifest {
  uploadId: string
  totalBytes: number
}

export function getArchiveTransferChunkCount(manifest: ArchiveTransferManifest): number {
  if (!/^[a-f0-9]{32}$/.test(manifest.uploadId) ||
      !Number.isSafeInteger(manifest.totalBytes) || manifest.totalBytes < 1 ||
      manifest.totalBytes > ARCHIVE_TRANSFER_MAX_BYTES) {
    throw new RangeError('Invalid archive transfer manifest')
  }
  return Math.ceil(manifest.totalBytes / ARCHIVE_TRANSFER_CHUNK_BYTES)
}

export function getArchiveTransferChunkLength(manifest: ArchiveTransferManifest, index: number): number {
  const count = getArchiveTransferChunkCount(manifest)
  if (!Number.isSafeInteger(index) || index < 0 || index >= count) {
    throw new RangeError('Invalid archive chunk index')
  }
  return Math.min(ARCHIVE_TRANSFER_CHUNK_BYTES, manifest.totalBytes - index * ARCHIVE_TRANSFER_CHUNK_BYTES)
}

function additionalData(manifest: ArchiveTransferManifest, index: number) {
  return new TextEncoder().encode(JSON.stringify([
    'manyone:archive-restore:v1',
    manifest.uploadId,
    manifest.totalBytes,
    index,
  ]))
}

export function generateArchiveTransferKey(): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(KEY_BYTES))
}

export async function importArchiveTransferKey(raw: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  if (raw.byteLength !== KEY_BYTES) throw new RangeError('Invalid archive transfer key')
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

export async function sealArchiveTransferChunk(
  manifest: ArchiveTransferManifest,
  index: number,
  plaintext: Uint8Array<ArrayBuffer>,
  key: CryptoKey,
): Promise<Uint8Array<ArrayBuffer>> {
  if (plaintext.byteLength !== getArchiveTransferChunkLength(manifest, index)) {
    throw new RangeError('Invalid archive chunk length')
  }
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: additionalData(manifest, index), tagLength: 128 },
    key,
    plaintext,
  )
  const sealed = new Uint8Array(iv.length + encrypted.byteLength)
  sealed.set(iv)
  sealed.set(new Uint8Array(encrypted), iv.length)
  return sealed
}

export async function openArchiveTransferChunk(
  manifest: ArchiveTransferManifest,
  index: number,
  sealed: Uint8Array<ArrayBuffer>,
  key: CryptoKey,
): Promise<Uint8Array<ArrayBuffer>> {
  const length = getArchiveTransferChunkLength(manifest, index)
  if (sealed.byteLength !== length + ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES) {
    throw new RangeError('Invalid sealed archive chunk length')
  }
  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: sealed.subarray(0, IV_BYTES),
      additionalData: additionalData(manifest, index),
      tagLength: 128,
    },
    key,
    sealed.subarray(IV_BYTES),
  )
  return new Uint8Array(decrypted)
}

export interface SealedArchiveTransferPart {
  index: number
  bytes: Uint8Array<ArrayBuffer>
}

// Finish validating and decoding before entering the existing history restore transaction.
export async function assembleArchiveTransfer(
  manifest: ArchiveTransferManifest,
  parts: readonly SealedArchiveTransferPart[],
  key: CryptoKey,
): Promise<string> {
  const count = getArchiveTransferChunkCount(manifest)
  if (parts.length !== count) throw new RangeError('Incomplete archive transfer')
  const ordered = new Map<number, Uint8Array<ArrayBuffer>>()
  for (const part of parts) {
    const size = getArchiveTransferChunkLength(manifest, part.index)
    if (ordered.has(part.index) || part.bytes.byteLength !== size + ARCHIVE_TRANSFER_PART_OVERHEAD_BYTES) {
      throw new RangeError('Invalid sealed archive part set')
    }
    ordered.set(part.index, part.bytes)
  }

  const all = new Uint8Array(manifest.totalBytes)
  for (let index = 0; index < count; index++) {
    const sealed = ordered.get(index)
    if (!sealed) throw new RangeError('Missing archive transfer part')
    const bytes = await openArchiveTransferChunk(manifest, index, sealed, key)
    all.set(bytes, index * ARCHIVE_TRANSFER_CHUNK_BYTES)
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(all)
}
