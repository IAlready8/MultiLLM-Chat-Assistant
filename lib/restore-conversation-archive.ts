import { ARCHIVE_RESTORE_STAGE_ORIGIN } from '@/lib/archive-restore-stage'
import { ACCOUNT_RESTORE_MAX_BYTES } from '@/lib/account-archive-limits'
import {
  ARCHIVE_TRANSFER_CHUNK_BYTES, ARCHIVE_TRANSFER_MAX_BYTES, generateArchiveTransferKey,
  getArchiveTransferChunkCount, getArchiveTransferChunkLength, importArchiveTransferKey, sealArchiveTransferChunk,
} from '@/lib/archive-restore-transfer'

type RestoreResult = {
  createdConversations: number
  createdMessages: number
  skippedConversations: number
}

async function readResponse(response: Response): Promise<Record<string, unknown>> {
  const parsed = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof parsed?.error === 'string' ? parsed.error : 'Unable to restore archive.')
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Unexpected archive restore response.')
  }
  return parsed
}

function resultFrom(body: Record<string, unknown>): RestoreResult {
  const { createdConversations, createdMessages, skippedConversations } = body
  if (typeof createdConversations !== 'number' || typeof createdMessages !== 'number' || typeof skippedConversations !== 'number' ||
      ![createdConversations, createdMessages, skippedConversations].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new Error('Unexpected archive restore result.')
  }
  return { createdConversations, createdMessages, skippedConversations }
}

function json(method: 'POST' | 'PATCH', body: string): RequestInit {
  return { method, body, headers: { 'Content-Type': 'application/json' }, cache: 'no-store' }
}

async function idempotentRequest(path: string, input: RequestInit) {
  for (let attempt = 0; attempt < 2; attempt++) {
    let res: Response
    try {
      res = await fetch(path, input)
    } catch (error) {
      if (attempt === 1) throw error
      continue
    }
    if (attempt === 0 && [502, 503, 504].includes(res.status)) {
      await res.body?.cancel().catch(() => undefined)
      continue
    }
    return readResponse(res)
  }
  throw new Error('Archive restore did not finish.')
}

export async function restoreConversationArchive(
  content: string,
  onProgress?: (completedParts: number, count: number) => void,
): Promise<RestoreResult> {
  const bytes = new TextEncoder().encode(content)
  if (bytes.byteLength > ARCHIVE_TRANSFER_MAX_BYTES) {
    throw new Error('This archive exceeds the 16 MiB restore limit.')
  }
  if (bytes.byteLength <= ACCOUNT_RESTORE_MAX_BYTES) {
    return resultFrom(await readResponse(await fetch('/api/account/restore', json('POST', content))))
  }

  if (process.env.NODE_ENV === 'production' &&
      (typeof window === 'undefined' || window.location.origin !== ARCHIVE_RESTORE_STAGE_ORIGIN)) {
    throw new Error('This archive exceeds the 3 MiB restore limit. Use Open archive as JSON to read it.')
  }

  const start = await readResponse(await fetch(
    '/api/account/restore/uploads', json('POST', JSON.stringify({ totalBytes: bytes.byteLength })),
  ))
  if (typeof start.uploadId !== 'string' || !/^[a-f0-9]{32}$/.test(start.uploadId) || start.totalBytes !== bytes.byteLength) {
    throw new Error('Unexpected archive upload response.')
  }
  const manifest = { uploadId: start.uploadId, totalBytes: bytes.byteLength }
  const path = '/api/account/restore/uploads/' + manifest.uploadId
  const rawKey = generateArchiveTransferKey()
  try {
    const key = await importArchiveTransferKey(rawKey)
    const count = getArchiveTransferChunkCount(manifest)
    onProgress?.(0, count)
    for (let index = 0; index < count; index++) {
      const offset = index * ARCHIVE_TRANSFER_CHUNK_BYTES
      const length = getArchiveTransferChunkLength(manifest, index)
      const sealed = await sealArchiveTransferChunk(manifest, index, bytes.subarray(offset, offset + length), key)
      await idempotentRequest(path + '?index=' + index, {
        method: 'PUT', body: sealed, headers: { 'Content-Type': 'application/octet-stream' }, cache: 'no-store',
      })
      onProgress?.(index + 1, count)
    }
    const keyText = btoa(String.fromCharCode(...rawKey)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    return resultFrom(await idempotentRequest(path, json('PATCH', JSON.stringify({ key: keyText }))))
  } catch (error) {
    // Incomplete attempts can be removed; completed receipts are never cancelled.
    try { await fetch(path, { method: 'DELETE', cache: 'no-store', signal: AbortSignal.timeout(3000) }) } catch {}
    throw error
  } finally {
    rawKey.fill(0)
  }
}
