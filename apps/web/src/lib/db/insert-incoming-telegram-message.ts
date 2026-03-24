import type { PgDatabase } from 'drizzle-orm/pg-core';
import type { PgQueryResultHKT } from 'drizzle-orm/pg-core/session';

import { incomingTelegramMessages } from './schema';
import * as schema from './schema';

export type TelegramMessagesDb = PgDatabase<PgQueryResultHKT, typeof schema>;

export type IncomingTelegramMessageInput = {
  userId: bigint | null;
  chatId: bigint;
  messageId: number;
  messageAt: Date;
};

export async function insertIncomingTelegramMessage(
  database: TelegramMessagesDb,
  input: IncomingTelegramMessageInput,
) {
  await database.insert(incomingTelegramMessages).values({
    userId: input.userId,
    chatId: input.chatId,
    messageId: input.messageId,
    messageAt: input.messageAt,
  });
}
