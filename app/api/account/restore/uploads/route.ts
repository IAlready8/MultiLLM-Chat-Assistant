import { z } from 'zod'
import { withArchiveUploadUser } from '@/lib/archive-restore-upload-request'
import { LlmRequestError, readBoundedJson } from '@/lib/llm-request'
import { startArchiveUpload } from '@/services/archive-restore-upload-service'

export const maxDuration = 30
const inputSchema = z.object({ totalBytes: z.number().int().positive() }).strict()

export async function POST(request: Request) {
  return withArchiveUploadUser(request, 'start', async userId => {
    const parsed = inputSchema.safeParse(await readBoundedJson(request, 512))
    if (!parsed.success) throw new LlmRequestError('Invalid archive upload request.', 400, 'INVALID_ARCHIVE_UPLOAD')
    return startArchiveUpload(userId, parsed.data.totalBytes)
  })
}
