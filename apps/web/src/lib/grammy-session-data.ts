/** Per-chat session: last message id per Telegram user id (string keys for JSON). */
export type SessionData = {
  lastMessageIdByUser: Record<string, number>;
};
