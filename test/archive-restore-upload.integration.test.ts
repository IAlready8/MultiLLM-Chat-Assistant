// @vitest-environment node
import { randomUUID } from 'node:crypto'
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import bcrypt from 'bcryptjs'
import pg from 'pg'
import {
  ARCHIVE_TRANSFER_CHUNK_BYTES, generateArchiveTransferKey,
  getArchiveTransferChunkCount, getArchiveTransferChunkLength,
  importArchiveTransferKey, sealArchiveTransferChunk,
} from '@/lib/archive-restore-transfer'

const dbUrl = new URL(process.env.DATABASE_URL || 'postgresql://127.0.0.1/not_configured')
const enabled = process.env.MANYONE_ARCHIVE_UPLOAD_NATIVE_TEST === 'true'
const atomicFixture = 'archive-transfer-qa-' + randomUUID()
const otherFixture = 'archive-transfer-qa-' + randomUUID()
const httpFixture = 'archive-transfer-qa-' + randomUUID()
const integrationBase = process.env.MANYONE_ARCHIVE_UPLOAD_TEST_ORIGIN
const browserFixture = 'archive-transfer-qa-' + randomUUID()
const chromiumPath = process.env.MANYONE_ARCHIVE_TEST_CHROMIUM
const db = new pg.Pool({ connectionString: dbUrl.toString() })
const testTime = '2026-12-04T12:00:00.000Z'
const archive = {
  format: 'multillm-conversation-archive',
  version: 1,
  exportedAt: testTime,
  conversations: [{ id: 'large-chat', title: 'Restored synthetic chat', createdAt: testTime, updatedAt: testTime }],
  messages: Array.from({ length: 50 }, (_, index) => ({
    id: 'large-msg-' + index,
    conversationId: 'large-chat', role: 'assistant', content: ('ab🙂'.repeat(21_200)) + String(index),
    provider: 'openai', model: 'example', createdAt: testTime, clientId: null, turnId: null,
    instanceId: null, position: index, generationStatus: index === 3 ? 'running' : 'complete',
  })),
}

describe.runIf(enabled)('native PostgreSQL large archive upload prototype', () => {
  beforeAll(async () => {
    expect(['127.0.0.1', 'localhost']).toContain(dbUrl.hostname)
    expect(dbUrl.pathname).toBe('/manyone_archive_upload_test')
    for (const id of [atomicFixture, otherFixture]) {
      await db.query('INSERT INTO "User" (id,email) VALUES ($1,$2)', [id, id + '@example.test'])
    }
  })

  afterAll(async () => {
    if (['127.0.0.1', 'localhost'].includes(dbUrl.hostname) &&
        dbUrl.pathname === '/manyone_archive_upload_test') {
      await db.query('DELETE FROM "User" WHERE id = ANY($1::text[])', [[atomicFixture, otherFixture, httpFixture, browserFixture]])
    }
    await db.end()
  })

  it('restores a 6 MB conversation atomically, with strict ownership and safe replay', async () => {
    const service = await import('@/services/archive-restore-upload-service')
    const bytes = new TextEncoder().encode(JSON.stringify(archive))
    expect(bytes.byteLength).toBeGreaterThan(6_300_000)
    const upload = await service.startArchiveUpload(atomicFixture, bytes.byteLength)
    const rawKey = generateArchiveTransferKey()
    const keyText = Buffer.from(rawKey).toString('base64url')
    const key = await importArchiveTransferKey(rawKey)
    rawKey.fill(0)
    const count = getArchiveTransferChunkCount(upload)
    const parts = await Promise.all(Array.from({ length: count }, (_, index) => {
      const start = index * ARCHIVE_TRANSFER_CHUNK_BYTES
      return sealArchiveTransferChunk(upload, index, bytes.subarray(start, start + getArchiveTransferChunkLength(upload, index)), key)
    }))

    await expect(service.startArchiveUpload(atomicFixture, bytes.byteLength)).rejects.toMatchObject({ status: 409 })
    await expect(service.putArchiveUploadPart(otherFixture, upload.uploadId, 0, parts[0])).rejects.toMatchObject({ status: 404 })
    await expect(service.cancelArchiveUpload(otherFixture, upload.uploadId)).rejects.toMatchObject({ status: 404 })
    await expect(service.finishArchiveUpload(otherFixture, upload.uploadId, keyText)).rejects.toMatchObject({ status: 404 })
    await service.putArchiveUploadPart(atomicFixture, upload.uploadId, 0, parts[0])
    await service.putArchiveUploadPart(atomicFixture, upload.uploadId, 0, parts[0])
    const changed = Uint8Array.from(parts[0])
    changed[40] ^= 1
    await expect(service.putArchiveUploadPart(atomicFixture, upload.uploadId, 0, changed)).rejects.toMatchObject({ status: 409 })
    await expect(service.finishArchiveUpload(atomicFixture, upload.uploadId, keyText)).rejects.toMatchObject({ code: 'INVALID_ARCHIVE_PARTS' })
    expect((await db.query('SELECT id FROM "Conversation" WHERE "userId"=$1', [atomicFixture])).rowCount).toBe(0)
    for (let index = count - 1; index >= 1; index--) {
      await service.putArchiveUploadPart(atomicFixture, upload.uploadId, index, parts[index])
    }
    const wrongKey = Buffer.from(generateArchiveTransferKey()).toString('base64url')
    await expect(service.finishArchiveUpload(atomicFixture, upload.uploadId, wrongKey)).rejects.toMatchObject({ code: 'INVALID_ARCHIVE_PARTS' })

    // Prove a database write failure cannot leave even the parent conversation behind.
    await db.query('ALTER TABLE "Message" ADD CONSTRAINT archive_qa_reject_length CHECK (length(content) < 13000) NOT VALID')
    try {
      await expect(service.finishArchiveUpload(atomicFixture, upload.uploadId, keyText)).rejects.toThrow()
      expect((await db.query('SELECT id FROM "Conversation" WHERE "userId"=$1', [atomicFixture])).rowCount).toBe(0)
      expect((await db.query('SELECT 1 FROM "ArchiveRestorePart" WHERE "uploadId"=$1', [upload.uploadId])).rowCount).toBe(count)
    } finally {
      await db.query('ALTER TABLE "Message" DROP CONSTRAINT archive_qa_reject_length')
    }

    const result = { createdConversations: 1, createdMessages: 50, skippedConversations: 0 }
    const finalize = () => service.finishArchiveUpload(atomicFixture, upload.uploadId, keyText)
    await expect(Promise.all([finalize(), finalize()])).resolves.toEqual([result, result])
    const rows = await db.query(`
      SELECT m.content, m."generationStatus" FROM "Message" m
      JOIN "Conversation" c ON c.id=m."conversationId"
      WHERE c."userId"=$1 ORDER BY m.id
    `, [atomicFixture])
    expect(rows.rows.map(m => m.content)).toEqual(archive.messages.map(m => m.content))
    expect(rows.rows[3].generationStatus).toBe('interrupted')
    expect((await db.query('SELECT 1 FROM "ArchiveRestorePart" WHERE "uploadId"=$1', [upload.uploadId])).rowCount).toBe(0)
    expect((await db.query('SELECT 1 FROM "Generation" WHERE "userId"=$1', [atomicFixture])).rowCount).toBe(0)
    expect((await db.query('SELECT 1 FROM "LlmQuotaUsage" WHERE "userId"=$1', [atomicFixture])).rowCount).toBe(0)
  }, 30_000)

  it.runIf(Boolean(integrationBase))('restores a large archive through signed-in HTTP and the real browser client', async () => {
    const origin = new URL(integrationBase!)
    expect(['127.0.0.1', 'localhost']).toContain(origin.hostname)
    expect(origin.protocol).toBe('http:')
    const { restoreConversationArchive } = await import('@/lib/restore-conversation-archive')
    const fetchReal = globalThis.fetch
    const jar = new Map<string, string>()
    const request = async (path: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers)
      headers.set('cookie', [...jar.values()].join('; '))
      if (init.method && init.method !== 'GET') headers.set('origin', origin.origin)
      const result = await fetchReal(new URL(path, origin), { ...init, headers, redirect: 'manual', signal: AbortSignal.timeout(25_000) })
      for (const cookie of result.headers.getSetCookie()) {
        const pair = cookie.split(';', 1)[0]
        jar.set(pair.split('=', 1)[0], pair)
      }
      return result
    }
    const password = randomUUID() + randomUUID()
    await db.query('INSERT INTO "User" (id,email,password) VALUES ($1,$2,$3)', [httpFixture, httpFixture + '@example.test', await bcrypt.hash(password, 10)])
    const anonymous = await request('/api/account/restore/uploads', { method: 'POST', body: '{}' })
    expect(anonymous.status).toBe(401)
    const csrf = await (await request('/api/auth/csrf')).json()
    const login = await request('/api/auth/callback/credentials?json=true', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ csrfToken: csrf.csrfToken, email: httpFixture + '@example.test', password, callbackUrl: origin.origin, json: 'true' }),
    })
    expect([200, 302]).toContain(login.status)
    expect((await (await request('/api/auth/session')).json()).user?.id).toBe(httpFixture)
    vi.stubGlobal('fetch', request)
    try {
      const transfer = JSON.stringify(archive)
      const progress: number[] = []
      await expect(restoreConversationArchive(transfer, (sent) => progress.push(sent)))
        .resolves.toEqual({ createdConversations: 1, createdMessages: 50, skippedConversations: 0 })
      expect(progress).toEqual([0, 1, 2, 3, 4])
      await expect(restoreConversationArchive(transfer))
        .resolves.toEqual({ createdConversations: 0, createdMessages: 0, skippedConversations: 1 })
    } finally {
      vi.unstubAllGlobals()
    }
    expect((await db.query('SELECT 1 FROM "ArchiveRestorePart" p JOIN "ArchiveRestoreUpload" u ON u.id=p."uploadId" WHERE u."userId"=$1', [httpFixture])).rowCount).toBe(0)
  }, 90_000)


  it.runIf(Boolean(integrationBase && chromiumPath))('restores a large encrypted file from mobile Settings in Chromium', async () => {
    const origin = new URL(integrationBase!)
    expect(['127.0.0.1', 'localhost']).toContain(origin.hostname)
    expect(origin.protocol).toBe('http:')
    const { chromium, expect: expectPage } = await import('@playwright/test')
    const { encrypt } = await import('@/lib/crypto')
    const accountPassword = randomUUID() + randomUUID()
    await db.query('INSERT INTO "User" (id,email,password) VALUES ($1,$2,$3)', [browserFixture, browserFixture + '@example.test', await bcrypt.hash(accountPassword, 10)])
    const archivePassword = 'Synthetic-only test archive phrase'
    const encrypted = await encrypt(JSON.stringify(archive), archivePassword)
    const browser = await chromium.launch({ executablePath: chromiumPath, args: ['--no-sandbox'] })
    try {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
      page.setDefaultTimeout(45_000)
      const parts: number[] = []
      const plaintextLeaks: boolean[] = []
      page.on('request', request => {
        const target = new URL(request.url())
        if (!target.pathname.startsWith('/api/account/restore/uploads')) return
        if (request.method() === 'PUT') parts.push(Number(target.searchParams.get('index')))
        else if (request.method() === 'POST' || request.method() === 'PATCH') {
          const data = request.postData() ?? ''
          plaintextLeaks.push(data.includes(archivePassword) || data.includes('large-msg-0'))
        }
      })
      await page.goto(new URL('/auth/signin?callbackUrl=%2Fsettings', origin).toString())
      await page.getByLabel('Email', { exact: true }).fill(browserFixture + '@example.test')
      await page.getByLabel('Password', { exact: true }).fill(accountPassword)
      await page.getByRole('button', { name: 'Sign in with password', exact: true }).click()
      await page.waitForURL('**/settings')
      await page.getByRole('tab', { name: 'Advanced', exact: true }).click()
      await page.getByLabel('Conversation archive password').fill(archivePassword)
      await page.getByLabel('Open an existing archive').setInputFiles({
        name: 'large.encrypted', mimeType: 'text/plain', buffer: Buffer.from(encrypted),
      })
      await page.getByRole('button', { name: 'Restore into my account', exact: true }).click()
      try {
        await expectPage(page.getByText('Restored 1 conversations and 50 messages. Skipped 0 existing copies.', { exact: true }))
          .toBeVisible({ timeout: 25_000 })
      } catch (error) {
        const alerts = await page.getByRole('alert').allTextContents()
        throw new Error('Mobile restore did not complete; alerts: ' + alerts.map(text => text.slice(0, 180)).join('; '), { cause: error })
      }
      expect(parts).toEqual([0, 1, 2, 3])
      expect(plaintextLeaks).toEqual([false, false])
    } finally {
      await browser.close()
    }
  }, 120_000)


  it('enforces the shared upload byte budget and releases cancelled reservations', async () => {
    const service = await import('@/services/archive-restore-upload-service')
    const users = Array.from({ length: 9 }, () => 'archive-transfer-capacity-' + randomUUID())
    try {
      for (const id of users) await db.query('INSERT INTO "User" (id,email) VALUES ($1,$2)', [id, id + '@example.test'])
      const manifest = await service.startArchiveUpload(users[0], 16 * 1024 * 1024)
      const rest = await Promise.allSettled(users.slice(1).map(id => service.startArchiveUpload(id, 16 * 1024 * 1024)))
      expect(rest.filter(result => result.status === 'fulfilled')).toHaveLength(7)
      const refused = rest.findIndex(result => result.status === 'rejected')
      expect(rest[refused]).toMatchObject({ status: 'rejected', reason: { code: 'ARCHIVE_UPLOAD_BUSY' } })
      await service.cancelArchiveUpload(users[0], manifest.uploadId)
      await expect(service.startArchiveUpload(users[refused + 1], 16 * 1024 * 1024)).resolves.toHaveProperty('uploadId')
    } finally {
      await db.query('DELETE FROM "User" WHERE id = ANY($1::text[])', [users])
    }
  }, 15_000)


  it.runIf(Boolean(integrationBase && process.env.CRON_SECRET))('removes expired ciphertext through maintenance without a new upload', async () => {
    const origin = new URL(integrationBase!)
    expect(['127.0.0.1', 'localhost']).toContain(origin.hostname)
    expect(origin.protocol).toBe('http:')
    const { startArchiveUpload, putArchiveUploadPart } = await import('@/services/archive-restore-upload-service')
    const owners = ['qa-expired-cleanup-' + randomUUID(), 'qa-active-cleanup-' + randomUUID()]
    try {
      for (const id of owners) await db.query('INSERT INTO "User" (id,email) VALUES ($1,$2)', [id, id + '@example.test'])
      const [expired, active] = await Promise.all(owners.map(id => startArchiveUpload(id, 4_000_000)))
      const sample = new Uint8Array(ARCHIVE_TRANSFER_CHUNK_BYTES + 28)
      sample[0] = 88
      await putArchiveUploadPart(owners[0], expired.uploadId, 0, sample)
      await putArchiveUploadPart(owners[1], active.uploadId, 0, sample)
      await db.query(`UPDATE "ArchiveRestoreUpload" SET "expiresAt"=clock_timestamp()-interval '1 second' WHERE id=$1`, [expired.uploadId])

      const path = new URL('/api/cron/generations', origin)
      expect((await fetch(path)).status).toBe(401)
      expect((await db.query('SELECT id FROM "ArchiveRestoreUpload" WHERE id=$1', [expired.uploadId])).rowCount).toBe(1)
      const result = await fetch(path, { headers: { authorization: 'Bearer ' + process.env.CRON_SECRET }, signal: AbortSignal.timeout(20_000) })
      expect(result.status).toBe(200)
      expect((await result.json()).archiveUploadsPurged).toBeGreaterThanOrEqual(1)
      expect((await db.query('SELECT id FROM "ArchiveRestoreUpload" WHERE id=$1', [expired.uploadId])).rowCount).toBe(0)
      expect((await db.query('SELECT 1 FROM "ArchiveRestorePart" WHERE "uploadId"=$1', [expired.uploadId])).rowCount).toBe(0)
      expect((await db.query('SELECT get_byte(bytes,0)::int AS first FROM "ArchiveRestorePart" WHERE "uploadId"=$1', [active.uploadId])).rows)
        .toEqual([{ first: 88 }])
    } finally {
      await db.query('DELETE FROM "User" WHERE id = ANY($1::text[])', [owners])
    }
  }, 30_000)


  it('refuses expired or deletion-pending accounts and releases cancelled storage', async () => {
    const service = await import('@/services/archive-restore-upload-service')
    const start = () => service.startArchiveUpload(otherFixture, 4_000_000)
    const stale = await start()
    await db.query('UPDATE "ArchiveRestoreUpload" SET "expiresAt"=now() WHERE id=$1', [stale.uploadId])
    await expect(service.cancelArchiveUpload(otherFixture, stale.uploadId)).rejects.toMatchObject({ status: 404 })
    const fresh = await start()
    await expect(service.cancelArchiveUpload(otherFixture, fresh.uploadId)).resolves.toEqual({ cancelled: true })
    await expect(service.cancelArchiveUpload(otherFixture, fresh.uploadId)).rejects.toMatchObject({ status: 404 })
    const another = await start()
    await db.query('UPDATE "User" SET "deletionRequestedAt"=now() WHERE id=$1', [otherFixture])
    await expect(service.cancelArchiveUpload(otherFixture, another.uploadId)).rejects.toMatchObject({ status: 401 })
    await db.query('DELETE FROM "User" WHERE id=$1', [otherFixture])
    expect((await db.query('SELECT 1 FROM "ArchiveRestoreUpload" WHERE id=$1', [another.uploadId])).rowCount).toBe(0)
  }, 12_000)
})
