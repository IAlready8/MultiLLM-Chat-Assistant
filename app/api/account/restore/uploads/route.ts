import { z } from 'zod'
import { archiveUploadResponseHeaders, isArchiveUploadAvailable, withArchiveUploadUser } from '@/lib/archive-restore-upload-request'
import { ARCHIVE_TRANSFER_MAX_BYTES } from '@/lib/archive-restore-transfer'
import { LlmRequestError, readBoundedJson } from '@/lib/llm-request'
import { startArchiveUpload } from '@/services/archive-restore-upload-service'

export const maxDuration = 30
const inputSchema = z.object({ totalBytes: z.number().int().positive() }).strict()

// Capability only: no session or database access and never cached across deploys.
export function GET(request: Request) {
  const headers = archiveUploadResponseHeaders
  return isArchiveUploadAvailable(request.url)
    ? Response.json({ maxBytes: ARCHIVE_TRANSFER_MAX_BYTES }, { headers })
    : Response.json({ error: 'Not found' }, { status: 404, headers })
}

export async function POST(request: Request) {
  return withArchiveUploadUser(request, 'start', async userId => {
    const parsed = inputSchema.safeParse(await readBoundedJson(request, 512))
    if (!parsed.success) throw new LlmRequestError('Invalid archive upload request.', 400, 'INVALID_ARCHIVE_UPLOAD')
    return startArchiveUpload(userId, parsed.data.totalBytes)
  })
}
