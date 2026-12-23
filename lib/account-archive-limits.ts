// Shared by export, restore, and Settings so archive row limits cannot drift.
export const ACCOUNT_ARCHIVE_MAX_CONVERSATIONS = 500
export const ACCOUNT_ARCHIVE_MAX_MESSAGES = 5_000
// Keep below the deployed function request-body limit, including for direct API callers.
export const ACCOUNT_RESTORE_MAX_BYTES = 3 * 1024 * 1024
