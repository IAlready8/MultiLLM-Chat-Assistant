import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  CreditCard,
  GitCompareArrows,
  KeyRound,
  LifeBuoy,
  MessagesSquare,
  Sparkles,
  Users,
} from 'lucide-react'
import { ActivationChecklist } from '@/components/activation-checklist'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const destinations = [
  {
    href: '/multi-chat',
    title: 'Multi-Chat',
    description:
      'Send one brief to several AI providers at once and watch every answer stream in.',
    detail: 'Claude, Gemini, OpenAI and more, side by side',
    icon: MessagesSquare,
  },
  {
    href: '/comparison',
    title: 'Comparison',
    description:
      'Reopen saved runs and judge the answers against each other, not from memory.',
    detail: 'Saved history, ready to revisit',
    icon: GitCompareArrows,
  },
  {
    href: '/personas',
    title: 'Personas',
    description:
      'Save, edit, and delete persona drafts. Applying a saved persona to a chat is not available in this release.',
    detail: 'Saved drafts you can edit later',
    icon: Users,
  },
  {
    href: '/analytics',
    title: 'Analytics',
    description:
      'See which providers and models you actually use, and how your allowance is tracking.',
    detail: 'Usage, models and monthly allowance',
    icon: BarChart3,
  },
  {
    href: '/settings',
    title: 'Settings & API keys',
    description:
      'Connect your own provider keys. They are encrypted at rest and never shown back in full.',
    detail: 'Bring your own keys, stay in control',
    icon: KeyRound,
  },
  {
    href: '/billing',
    title: 'Billing & plan',
    description:
      'Check your plan, allowance and subscription state in one place.',
    detail: 'Free today, paid when it opens',
    icon: CreditCard,
  },
  {
    href: '/support',
    title: 'Support',
    description:
      'Get help, export your data, or manage your account without digging through menus.',
    detail: 'Help, export and account controls',
    icon: LifeBuoy,
  },
] as const

const steps = [
  ['1', 'Write one brief', 'The question, draft or decision you want tested.'],
  ['2', 'Pick your providers', 'Choose the models that should answer it.'],
  ['3', 'Compare and keep it', 'Answers stream in together and save for later.'],
] as const

export default function WorkspacePage() {
  return (
    <div className="container mx-auto max-w-6xl space-y-10 px-4 py-10">
      <header className="space-y-5">
        <p className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          ManyOne workspace
        </p>
        <div className="max-w-3xl space-y-3">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            One brief. Every angle.
          </h1>
          <p className="text-lg text-muted-foreground">
            Run the same prompt across the AI providers you connect, compare
            the answers side by side, and come back to the whole run whenever
            you need it.
          </p>
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-lg border p-4">
            <dt className="font-semibold">Up to 4 models</dt>
            <dd className="text-muted-foreground">
              in a single comparison run
            </dd>
          </div>
          <div className="rounded-lg border p-4">
            <dt className="font-semibold">Your keys, encrypted</dt>
            <dd className="text-muted-foreground">
              providers bill you directly
            </dd>
          </div>
          <div className="rounded-lg border p-4">
            <dt className="font-semibold">Saved automatically</dt>
            <dd className="text-muted-foreground">
              reopen any run from Comparison
            </dd>
          </div>
        </dl>
      </header>

      <section aria-labelledby="workspace-destinations" className="space-y-4">
        <h2 id="workspace-destinations" className="text-xl font-semibold">
          Everything in your workspace
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map(destination => {
            const Icon = destination.icon
            return (
              <Link key={destination.href} href={destination.href} className="group">
                <Card className="h-full transition-colors group-hover:border-primary/60 group-focus-visible:border-primary">
                  <CardHeader className="space-y-3">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <CardTitle className="flex items-center justify-between gap-2">
                      {destination.title}
                      <ArrowRight
                        className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </CardTitle>
                    <CardDescription>{destination.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm font-medium">
                    {destination.detail}
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="space-y-4">
        <h2 id="how-it-works" className="text-xl font-semibold">
          How it works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map(([number, title, body]) => (
            <li key={number} className="rounded-lg border p-5">
              <p className="text-3xl font-bold">{number}</p>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="next-step" className="space-y-4">
        <h2 id="next-step" className="text-xl font-semibold">
          Your next step
        </h2>
        <ActivationChecklist />
      </section>
    </div>
  )
}
