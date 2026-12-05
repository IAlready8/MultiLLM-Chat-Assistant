export interface BaseModel {
  id: string
  createdAt: Date
  updatedAt: Date
}

export interface User extends BaseModel {
  name?: string | null
  email?: string | null
  emailVerified?: Date | null
  image?: string | null
  password?: string | null
  deletionRequestedAt?: Date | null
  passwordVersion?: number
  role?: 'OWNER' | 'ADMIN' | 'MEMBER' | null
}

export type MessageRole = 'user' | 'assistant' | 'system'

export interface Conversation extends BaseModel {
  title: string
  userId: string
}

export interface Generation {
  leaseExpiresAt: Date
  id: string
  requestHash: string
  userId: string
  conversationId: string
  messageId: string
  message?: Message
  status: string
  promptTokens: number
  completionTokens: number
  usageSource: string
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  clientId?: string | null
  instanceId?: string | null
  turnId?: string | null
  position?: number | null
  generationStatus?: string
  id: string
  role: MessageRole
  content: string
  provider?: string | null
  model?: string | null
  createdAt: Date
  conversationId: string
}

export interface Persona extends BaseModel {
  title: string
  description?: string | null
  prompt: string
  userId: string
}

export interface Goal extends BaseModel {
  title: string
  description?: string | null
  status: string
  userId: string
}

export interface Team extends BaseModel {
  name: string
}

export interface Subscription {
  id: string
  userId: string
  tier: string
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  stripePriceId?: string | null
  stripeCurrentPeriodEnd?: Date | null
  stripeStatus?: string | null
  stripeCancelAtPeriodEnd: boolean
}

export interface Analytics extends BaseModel {
  event: string
  payload?: string | null
  userId: string
}

export type PrismaModelDelegate<T> = {
  findMany: (...args: any[]) => Promise<T[]>
  findFirst: (...args: any[]) => Promise<T | null>
  findUnique: (...args: any[]) => Promise<T | null>
  count: (...args: any[]) => Promise<number>
  create: (...args: any[]) => Promise<T>
  createMany: (args: { data: T[] }) => Promise<{ count: number }>
  update: (...args: any[]) => Promise<T>
  delete: (...args: any[]) => Promise<T>
  deleteMany: (...args: any[]) => Promise<{ count: number }>
  upsert: (...args: any[]) => Promise<T>
  updateMany: (...args: any[]) => Promise<{ count: number }>
}

export interface AccountDeletion {
  userId: string
  stripeCustomerId: string | null
  status: string
  requestedAt: Date
  updatedAt: Date
  completedAt: Date | null
  leaseToken: string | null
  leaseExpiresAt: Date | null
  attempts: number
  lastErrorCode: string | null
}

export interface PrismaClient {
  account: PrismaModelDelegate<{ id: string; userId: string; provider: string }>
  accountDeletion: PrismaModelDelegate<AccountDeletion>
  rateLimitBucket: PrismaModelDelegate<{ id: string; timestamps: bigint[]; expiresAt: Date }>
  llmQuotaUsage: PrismaModelDelegate<{ id: string; userId: string; units: number; createdAt: Date }>
  generation: PrismaModelDelegate<Generation>
  stripeWebhookEvent: PrismaModelDelegate<{ id: string; createdAt: Date }>
  verificationToken: PrismaModelDelegate<{ identifier: string; token: string; expires: Date }>
  user: PrismaModelDelegate<User>
  conversation: PrismaModelDelegate<Conversation>
  message: PrismaModelDelegate<Message>
  persona: PrismaModelDelegate<Persona>
  goal: PrismaModelDelegate<Goal>
  subscription: PrismaModelDelegate<Subscription>
  analytics: PrismaModelDelegate<Analytics>
  providerConfig: PrismaModelDelegate<any>
  team: PrismaModelDelegate<Team>
  $transaction: <T>(fn: (tx: PrismaClient) => Promise<T>, options?: { timeout?: number; maxWait?: number; isolationLevel?: 'RepeatableRead' }) => Promise<T>
  $queryRaw: (...args: any[]) => Promise<unknown>
}
