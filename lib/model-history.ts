type HistoryMessage = {
  id?: string
  clientId?: string
  role: 'system' | 'user' | 'assistant'
  content: string
  provider?: string
  model?: string
  instanceId?: string
  turnId?: string
  generationStatus?: string
}

export type ModelHistoryMessage = { role: 'system' | 'user' | 'assistant'; content: string }

/** Messages sent to one model, grouped by the user turn that starts each group. */
export type ModelHistoryTurn = { key: string; messages: ModelHistoryMessage[] }

export const PREAMBLE_TURN_KEY = '__preamble__'
export const STOPPED_REPLY_NOTE = '[Stopped]'

const isCompleteAssistant = (message: HistoryMessage) =>
  message.role === 'assistant' && Boolean(message.content.trim()) && (!message.generationStatus || message.generationStatus === 'complete')

const isUsablePartialAssistant = (message: HistoryMessage) =>
  message.role === 'assistant' && Boolean(message.content.trim()) && Boolean(message.generationStatus) && message.generationStatus !== 'complete'

const belongsToInstance = (
  message: HistoryMessage,
  instance: { id: string; provider: string; model: string },
  instanceTurns: Set<string | undefined>,
  hasInstanceHistory: boolean,
) => {
  if (message.provider !== instance.provider || message.model !== instance.model) return false
  // After reload or adding an instance, retain earlier model history for turns
  // this instance did not participate in. A failed own response must not be
  // replaced by another instance's answer for the same turn.
  const hasOwnTurn = message.turnId ? instanceTurns.has(message.turnId) : hasInstanceHistory
  return !hasOwnTurn || !message.instanceId || message.instanceId === instance.id
}

const replyContent = (message: HistoryMessage) =>
  isCompleteAssistant(message) ? message.content : `${message.content}\n\n${STOPPED_REPLY_NOTE}`

export function buildModelHistoryTurns(messages: HistoryMessage[], instance: { id: string; provider: string; model: string }): ModelHistoryTurn[] {
  const hasInstanceHistory = messages.some(message => message.instanceId === instance.id)
  const instanceTurns = new Set(messages.filter(message => message.instanceId === instance.id && message.turnId).map(message => message.turnId))
  const compatible = messages.filter(message => {
    if (!message.content.trim()) return false
    if (message.role !== 'assistant') return true
    if (!isCompleteAssistant(message)) return false
    return belongsToInstance(message, instance, instanceTurns, hasInstanceHistory)
  })
  // A regeneration is an alternative for a turn, not another consecutive answer.
  const latest = new Map<string, HistoryMessage>()
  for (const message of compatible) {
    if (message.role === 'assistant' && message.turnId) latest.set(message.turnId, message)
  }
  // A newly added provider has no answers of its own. Pair each earlier user
  // turn with another model's completed reply so the joiner sees context
  // instead of a run of unanswered prompts it would try to answer again.
  const fallback = new Map<string, HistoryMessage>()
  for (const message of messages) {
    if (!message.turnId || !isCompleteAssistant(message) || instanceTurns.has(message.turnId) || latest.has(message.turnId)) continue
    fallback.set(message.turnId, message)
  }
  // Canceled or failed replies still pair a prior turn when they contain text.
  // Prefer this model's own partial over another model's stopped reply.
  const partial = new Map<string, HistoryMessage>()
  for (const message of messages) {
    if (!message.turnId || !isUsablePartialAssistant(message) || latest.has(message.turnId) || fallback.has(message.turnId)) continue
    const own = belongsToInstance(message, instance, instanceTurns, hasInstanceHistory)
    if (instanceTurns.has(message.turnId) && !own) continue
    const existing = partial.get(message.turnId)
    if (!existing || own || !belongsToInstance(existing, instance, instanceTurns, hasInstanceHistory)) {
      partial.set(message.turnId, message)
    }
  }
  const userTurns = new Set(compatible.filter(message => message.role === 'user').map(message => message.id || message.clientId).filter(Boolean))
  const lastUser = [...compatible].reverse().find(message => message.role === 'user')
  const lastUserTurn = lastUser?.id || lastUser?.clientId
  const turns: ModelHistoryTurn[] = []
  let current: ModelHistoryTurn | undefined
  compatible.forEach((message, index) => {
    if (message.role === 'assistant' && message.turnId) {
      if (userTurns.has(message.turnId) || latest.get(message.turnId) !== message) return
    }
    const turn = message.role === 'user' ? message.id || message.clientId : undefined
    if (message.role === 'user') {
      current = { key: turn || `turn-${index}`, messages: [] }
      turns.push(current)
    } else if (!current) {
      current = { key: PREAMBLE_TURN_KEY, messages: [] }
      turns.push(current)
    }
    current.messages.push({ role: message.role, content: message.content })
    // The current prompt stays unanswered. Partial replies only pair earlier turns.
    const answer = turn ? latest.get(turn) ?? fallback.get(turn) ?? (turn !== lastUserTurn ? partial.get(turn) : undefined) : undefined
    if (answer) current.messages.push({ role: 'assistant', content: replyContent(answer) })
  })
  // Prior turns must stay paired. An unanswered user prompt followed by the
  // current prompt would make the model answer the old turn, and Anthropic
  // rejects consecutive user messages.
  const currentTurn = [...turns].reverse().find(turn => turn.messages.some(message => message.role === 'user'))
  return turns.filter(turn => {
    if (turn === currentTurn || turn.key === PREAMBLE_TURN_KEY) return true
    const hasUser = turn.messages.some(message => message.role === 'user')
    const hasAssistant = turn.messages.some(message => message.role === 'assistant')
    return !hasUser || hasAssistant
  })
}

export function buildModelHistory(messages: HistoryMessage[], instance: { id: string; provider: string; model: string }): ModelHistoryMessage[] {
  return buildModelHistoryTurns(messages, instance).flatMap(turn => turn.messages)
}
