import { z } from 'zod'
import { apiReadCacheKey, invalidateApiReadCache } from '@/lib/api-read-cache'
import { readArchiveUploadPart, withArchiveUploadUser } from '@/lib/archive-restore-upload-request'
import { LlmRequestError, readBoundedJson } from '@/lib/llm-request'
import { cancelArchiveUpload, finishArchiveUpload, putArchiveUploadPart } from '@/services/archive-restore-upload-service'

export const maxDuration = 30
type RouteContext = { params: Promise<{ id: string }> }
const finishSchema = z.object({ key: z.string().length(43) }).strict()

export async function PUT(request: Request, context: RouteContext) {
  return withArchiveUploadUser(request, 'part', async userId => {
    const { id } = await context.params
    const index = new URL(request.url).searchParams.get('index')
    if (index === null || !/^[0-7]$/.test(index)) {
      throw new LlmRequestError('Invalid archive part index.', 400, 'INVALID_ARCHIVE_PART')
    }
    return putArchiveUploadPart(userId, id, Number(index), await readArchiveUploadPart(request))
  })
}

export async function PATCH(request: Request, context: RouteContext) {
  return withArchiveUploadUser(request, 'finish', async userId => {
    const { id } = await context.params
    const parsed = finishSchema.safeParse(await readBoundedJson(request, 512))
    if (!parsed.success) throw new LlmRequestError('Invalid archive transfer request.', 400, 'INVALID_ARCHIVE_UPLOAD')
    const restored = await finishArchiveUpload(userId, id, parsed.data.key)
    invalidateApiReadCache(apiReadCacheKey('/api/conversations', userId))
    return restored
  })
}

export async function DELETE(request: Request, context: RouteContext) {
  return withArchiveUploadUser(request, 'cancel', async userId => {
    const { id } = await context.params
    return cancelArchiveUpload(userId, id)
  })
}
