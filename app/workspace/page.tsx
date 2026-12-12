import { ActivationChecklist } from '@/components/activation-checklist'

export default function WorkspacePage() {
  return (
    <div className="container mx-auto max-w-3xl space-y-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Compare one brief</h1>
        <p className="text-muted-foreground">
          Send the same prompt to two AI providers and come back to both answers later.
        </p>
      </header>
      <ActivationChecklist />
    </div>
  )
}
