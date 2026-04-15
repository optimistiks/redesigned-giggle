import { db } from '@/layers/shared/lib/client';

import { incomingTelegramMessages } from './schema';

export type IncomingTelegramMessageInput = {
  userId: bigint | null;
  chatId: bigint;
  messageId: number;
  messageAt: Date;
};

export async function insertIncomingTelegramMessage(
  input: IncomingTelegramMessageInput,
) {
  await db.insert(incomingTelegramMessages).values({
    userId: input.userId,
    chatId: input.chatId,
    messageId: input.messageId,
    messageAt: input.messageAt,
  });
}
