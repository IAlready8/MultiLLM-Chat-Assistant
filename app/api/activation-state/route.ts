import { NextResponse } from 'next/server'
import { getAuthenticatedUser } from '@/lib/api-auth'
import { getUserProviderConfigs } from '@/lib/api-key-service'
import { isProviderOperational } from '@/lib/provider-registry'
import { ConversationService } from '@/services/conversation-service.db'

export async function GET() {
  const authCheck = await getAuthenticatedUser()
  if (authCheck instanceof NextResponse) return authCheck
  const { user } = authCheck

  try {
    const [configs, savedComparisons] = await Promise.all([
      getUserProviderConfigs(user.id),
      ConversationService.getSavedBriefComparisonCountByUserId(user.id),
    ])

    return NextResponse.json({
      configuredProviders: new Set(configs.map(config => config.provider).filter(isProviderOperational)).size,
      savedComparisons,
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Failed to load activation state:', error)
    return NextResponse.json(
      { error: 'Failed to load activation state' },
      { status: 500 }
    )
  }
}
