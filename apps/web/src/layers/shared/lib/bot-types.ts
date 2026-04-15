import type { Bot as GrammyBot, Context, LazySessionFlavor } from 'grammy';

/** Per-chat session: last message id per Telegram user id (string keys for JSON). */
export type SessionData = {
  lastMessageIdByUser: Record<string, number>;
};

export type BotContext = Context & LazySessionFlavor<SessionData>;

export type Bot = GrammyBot<BotContext>;
