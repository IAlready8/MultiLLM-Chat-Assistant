import { PrismaClient as PrismaClientRuntime } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { buildPgPoolConfig, getDatabaseUrl } from '@/lib/database-url'
import { validateStartupEnvironment } from '@/lib/startup-validation'
import type {
  Analytics,
  Conversation,
  Goal,
  Message,
  Persona,
  PrismaClient,
  PrismaModelDelegate,
  Subscription,
  Team,
  User,
} from '@/types/prisma'

type GlobalPrismaClient = typeof globalThis & {
  __multiLlmPrismaClient?: PrismaClientRuntime
}

const prismaGlobal = globalThis as GlobalPrismaClient

validateStartupEnvironment()
const isProduction = process.env.NODE_ENV === 'production'
const databaseUrl = getDatabaseUrl()
const hasConfiguredDatabase = Boolean(databaseUrl)

if (isProduction && !hasConfiguredDatabase) {
  throw new Error(
    'DATABASE_URL (or POSTGRES_DATABASE_URL) is required in production. In-memory/stub database fallback is disabled.'
  )
}

const createStubDelegate = <T>(label: string): PrismaModelDelegate<T> => {
  const error = async () => {
    throw new Error(`Database access for ${label} is not available in this environment.`)
  }

  return {
    findMany: error,
    findFirst: error,
    findUnique: error,
    count: error,
    create: error,
    createMany: error,
    update: error,
    delete: error,
    deleteMany: async () => ({ count: 0 }),
    upsert: error,
    updateMany: async () => ({ count: 0 }),
  }
}

const createStubClient = (): PrismaClient => {
  const stub = {
    account: createStubDelegate<{ id: string; userId: string; provider: string }>('account'),
    accountDeletion: createStubDelegate<import('@/types/prisma').AccountDeletion>('accountDeletion'),
    rateLimitBucket: createStubDelegate<{ id: string; timestamps: bigint[]; expiresAt: Date }>('rateLimitBucket'),
    llmQuotaUsage: createStubDelegate<{ id: string; userId: string; units: number; createdAt: Date }>('llmQuotaUsage'),
    generation: createStubDelegate<import('@/types/prisma').Generation>('generation'),
    stripeWebhookEvent: createStubDelegate<{ id: string; createdAt: Date }>('stripeWebhookEvent'),
    verificationToken: createStubDelegate<{ identifier: string; token: string; expires: Date }>('verificationToken'),
    user: createStubDelegate<User>('user'),
    conversation: createStubDelegate<Conversation>('conversation'),
    message: createStubDelegate<Message>('message'),
    persona: createStubDelegate<Persona>('persona'),
    goal: createStubDelegate<Goal>('goal'),
    subscription: createStubDelegate<Subscription>('subscription'),
    analytics: createStubDelegate<Analytics>('analytics'),
    providerConfig: createStubDelegate<any>('providerConfig'),
    team: createStubDelegate<Team>('team'),
    $transaction: async <T>(fn: (tx: PrismaClient) => Promise<T>) =>
      fn(stub as PrismaClient),
    $queryRaw: async () => {
      throw new Error('Database access is not available in this environment.')
    },
  }

  return stub as PrismaClient
}

const createRuntimeClient = (): PrismaClient => {
  if (prismaGlobal.__multiLlmPrismaClient) {
    return prismaGlobal.__multiLlmPrismaClient as unknown as PrismaClient
  }

  const connectionString = databaseUrl
  if (!connectionString) {
    return createStubClient()
  }

  const adapter = new PrismaPg(buildPgPoolConfig(connectionString))
  const client = new PrismaClientRuntime({ adapter })

  if (!isProduction) {
    prismaGlobal.__multiLlmPrismaClient = client
  }

  return client as unknown as PrismaClient
}

const prisma: PrismaClient = hasConfiguredDatabase
  ? createRuntimeClient()
  : createStubClient()

export { prisma }
export default prisma
