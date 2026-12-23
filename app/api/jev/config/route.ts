import { isDeferredReleasePath, deferredReleaseResponse } from '@/lib/release-scope'
import { NextResponse } from 'next/server'
import { getAuthenticatedUser } from '@/lib/api-auth'
import {
  storeUserApiKey,
  getUserProviderConfigs,
  hasValidApiKey,
} from '@/lib/api-key-service'
import { LlmRequestError, readBoundedJson } from '@/lib/llm-request'
import prisma from '@/lib/prisma'
import { enforceWorkspaceWriteLimit } from '@/lib/route-rate-limit'

const MAX_CONFIG_BODY_BYTES = 4_096

// Manual validation (zod schema triggers false-positive redaction in tooling)
const parseConfigBody = (body: unknown): { token?: string; enabled: boolean } | null => {
  if (typeof body !== 'object' || body === null) return null
  const b = body as Record<string, unknown>
  const enabled = b.enabled
  if (typeof enabled !== 'boolean') return null
  const token = b.token
  if (token !== undefined && (typeof token !== 'string' || token.length < 1 || token.length > 200)) {
    return null
  }
  return { token: token as string | undefined, enabled }
}

/**
 * GET /api/jev/config
 * Returns Jev configuration status (never exposes the key).
 */
export async function GET() {
  const authCheck = await getAuthenticatedUser()
  if (authCheck instanceof NextResponse) return authCheck
  if (isDeferredReleasePath('/api/jev')) return deferredReleaseResponse()
  const { user } = authCheck

  try {
    const configs = await getUserProviderConfigs(user.id)
    const jev = configs.find((c) => c.provider === 'jev')

    if (!jev) {
      return NextResponse.json({ configured: false, enabled: false })
    }

    const settings = jev.settings ?? {}
    const enabled = settings.jevJudgingEnabled === true
    // ProviderConfig no longer exposes the key (credential boundary, #199):
    // check credential presence server-side instead of reading a field.
    const hasKey = await hasValidApiKey(user.id, 'jev')

    return NextResponse.json({
      configured: hasKey,
      enabled: enabled && jev.isActive,
      hasKey,
    })
  } catch {
    return NextResponse.json(
      { error: 'Failed to load Jev configuration' },
      { status: 500 },
    )
  }
}

/**
 * PUT /api/jev/config
 * Save Jev API key and enabled toggle.
 */
export async function PUT(request: Request) {
  const authCheck = await getAuthenticatedUser()
  if (authCheck instanceof NextResponse) return authCheck
  if (isDeferredReleasePath('/api/jev')) return deferredReleaseResponse()
  const { user } = authCheck
  const writeLimited = await enforceWorkspaceWriteLimit(user.id)
  if (writeLimited) return writeLimited

  let body: unknown
  try {
    // The body is a boolean plus an optional key of at most 200 characters.
    body = await readBoundedJson(request, MAX_CONFIG_BODY_BYTES)
  } catch (error) {
    if (error instanceof LlmRequestError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status })
    }
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = parseConfigBody(body)
  if (!parsed) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const { token, enabled } = parsed

  try {
    // Load existing to preserve key if not provided
    const configs = await getUserProviderConfigs(user.id)
    const existing = configs.find((c) => c.provider === 'jev')

    if (token) {
      // Store new key with enabled flag
      await storeUserApiKey(user.id, 'jev', token, {
        jevJudgingEnabled: enabled,
      })
    } else if (existing) {
      // Update only the enabled flag, preserve existing key
      const settings = { ...(existing.settings ?? {}), jevJudgingEnabled: enabled }
      await prisma.providerConfig.update({
        where: { userId_provider: { userId: user.id, provider: 'jev' } },
        data: { settings: JSON.stringify(settings), updatedAt: new Date() },
      })
    } else if (enabled) {
      return NextResponse.json(
        { error: 'API key is required to enable Jev judging.' },
        { status: 400 },
      )
    }

    return NextResponse.json({ configured: true, enabled })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to save Jev configuration' },
      { status: 500 },
    )
  }
}

/**
 * DELETE /api/jev/config
 * Remove Jev configuration entirely.
 */
export async function DELETE() {
  const authCheck = await getAuthenticatedUser()
  if (authCheck instanceof NextResponse) return authCheck
  if (isDeferredReleasePath('/api/jev')) return deferredReleaseResponse()
  const { user } = authCheck
  const writeLimited = await enforceWorkspaceWriteLimit(user.id)
  if (writeLimited) return writeLimited

  try {
    const { deleteUserProviderConfig } = await import('@/lib/api-key-service')
    await deleteUserProviderConfig(user.id, 'jev')
    return NextResponse.json({ configured: false, enabled: false })
  } catch {
    return NextResponse.json(
      { error: 'Failed to remove Jev configuration' },
      { status: 500 },
    )
  }
}
