'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Progress = { configuredProviders: number; savedComparisons: number }
type State = { status: 'loading' | 'error' } | { status: 'ready'; progress: Progress }

const nextActions = {
  connect: {
    title: 'Connect two providers',
    detail: 'Add your own API keys in Settings. Your providers bill you directly for usage.',
    label: 'Connect providers',
    href: '/settings',
  },
  compare: {
    title: 'Run your first comparison',
    detail: 'Send one brief to two different providers. Finished answers save automatically.',
    label: 'Open Multi-Chat',
    href: '/multi-chat',
  },
  saved: {
    title: 'Your first comparison is saved',
    detail: 'Reopen your saved answers in Comparison or run another brief from Multi-Chat.',
    label: 'Open saved comparisons',
    href: '/comparison',
  },
} as const

export function ActivationChecklist() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    const load = async () => {
      try {
        const response = await fetch('/api/activation-state', { cache: 'no-store', signal })
        if (!response.ok) throw new Error('Activation unavailable')
        const progress: Progress = await response.json()
        if (![progress.configuredProviders, progress.savedComparisons].every(value =>
          Number.isSafeInteger(value) && value >= 0
        )) throw new Error('Invalid progress')
        if (!signal.aborted) setState({ status: 'ready', progress })
      } catch {
        if (!signal.aborted) setState({ status: 'error' })
      }
    }

    void load()
    return () => controller.abort()
  }, [])

  if (state.status !== 'ready') {
    return (
      <Card aria-busy={state.status === 'loading'}>
        <CardContent className="space-y-3 pt-6">
          <p role="status">
            {state.status === 'loading' ? 'Checking your setup...' : 'Could not check your setup.'}
          </p>
          {state.status === 'error' && <Button asChild><Link href="/settings">Open Settings</Link></Button>}
        </CardContent>
      </Card>
    )
  }

  const action = state.progress.savedComparisons > 0 ? nextActions.saved
    : state.progress.configuredProviders >= 2 ? nextActions.compare
      : nextActions.connect
  return (
    <Card>
      <CardHeader><CardTitle>{action.title}</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{action.detail}</p>
        <Button asChild><Link href={action.href}>{action.label}</Link></Button>
      </CardContent>
    </Card>
  )
}
