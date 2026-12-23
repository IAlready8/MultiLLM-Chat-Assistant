// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  ARCHIVE_TRANSFER_CHUNK_BYTES,
  ARCHIVE_TRANSFER_MAX_BYTES,
  assembleArchiveTransfer,
  generateArchiveTransferKey,
  getArchiveTransferChunkCount,
  getArchiveTransferChunkLength,
  importArchiveTransferKey,
  openArchiveTransferChunk,
  sealArchiveTransferChunk,
} from '@/lib/archive-restore-transfer'

const uploadId = '0123456789abcdef0123456789abcdef'

describe('encrypted archive transfer chunks', () => {
  it('round-trips one large conversation across multiple bounded chunks without splitting UTF-8 characters incorrectly', async () => {
    const text = JSON.stringify({ messages: [{ content: 'ab🙂'.repeat(1_060_000) }] })
    const bytes = new TextEncoder().encode(text)
    const manifest = { uploadId, totalBytes: bytes.byteLength }
    const parts: Array<{ index: number; bytes: Uint8Array<ArrayBuffer> }> = []
    const key = await importArchiveTransferKey(generateArchiveTransferKey())

    const n = getArchiveTransferChunkCount(manifest)
    expect(n).toBe(4)
    for (let index = 0; index < n; index++) {
      const start = index * ARCHIVE_TRANSFER_CHUNK_BYTES
      const sealed = await sealArchiveTransferChunk(
        manifest,
        index,
        bytes.subarray(start, start + getArchiveTransferChunkLength(manifest, index)),
        key,
      )
      expect(sealed.byteLength).toBeLessThan(3 * 1024 * 1024)
      parts.push({ index, bytes: sealed })
    }

    // Storage order does not matter; the authenticated index does.
    expect(await assembleArchiveTransfer(manifest, parts.toReversed(), key)).toBe(text)
    await expect(assembleArchiveTransfer(manifest, parts.slice(1), key)).rejects.toThrow(RangeError)
    await expect(assembleArchiveTransfer(manifest, [...parts.slice(0, -1), parts[0]], key)).rejects.toThrow(RangeError)
  })

  it('rejects use under the wrong upload, chunk index, length, key, or modified ciphertext', async () => {
    const manifest = { uploadId, totalBytes: 2 * ARCHIVE_TRANSFER_CHUNK_BYTES }
    const bytes = new Uint8Array(ARCHIVE_TRANSFER_CHUNK_BYTES)
    const key = await importArchiveTransferKey(generateArchiveTransferKey())
    const wrongKey = await importArchiveTransferKey(generateArchiveTransferKey())
    const sealed = await sealArchiveTransferChunk(manifest, 0, bytes, key)
    const differentUpload = { ...manifest, uploadId: 'a'.repeat(32) }

    await expect(openArchiveTransferChunk(differentUpload, 0, sealed, key)).rejects.toThrow()
    await expect(openArchiveTransferChunk(manifest, 1, sealed, key)).rejects.toThrow()
    await expect(openArchiveTransferChunk(manifest, 0, sealed.subarray(1), key)).rejects.toThrow()
    await expect(openArchiveTransferChunk(manifest, 0, sealed, wrongKey)).rejects.toThrow()
    sealed[sealed.length - 1] ^= 1
    await expect(openArchiveTransferChunk(manifest, 0, sealed, key)).rejects.toThrow()
  })

  it('enforces total bytes, part counts, indexes and key size', async () => {
    const manifest = { uploadId, totalBytes: ARCHIVE_TRANSFER_MAX_BYTES }
    expect(getArchiveTransferChunkCount(manifest)).toBe(8)
    expect(() => getArchiveTransferChunkLength(manifest, 8)).toThrow(RangeError)
    expect(() => getArchiveTransferChunkCount({ uploadId, totalBytes: ARCHIVE_TRANSFER_MAX_BYTES + 1 })).toThrow(RangeError)
    expect(() => getArchiveTransferChunkCount({ uploadId, totalBytes: 0 })).toThrow(RangeError)
    expect(() => getArchiveTransferChunkCount({ uploadId: 'short', totalBytes: 1 })).toThrow(RangeError)
    await expect(importArchiveTransferKey(new Uint8Array(31))).rejects.toThrow(RangeError)
  })
})
