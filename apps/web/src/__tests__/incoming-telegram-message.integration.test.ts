import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, test } from 'vitest';

import { insertIncomingTelegramMessage } from '@/features/insert-incoming-telegram-message/insert-incoming-telegram-message';
import { db } from '@/layers/shared/lib/client';
import { incomingTelegramMessages } from '@/layers/shared/lib/schema';

describe('insertIncomingTelegramMessage', () => {
  afterEach(async () => {
    await db.delete(incomingTelegramMessages);
  });

  test('persists user id, chat id, message id, and message time', async () => {
    const userId = 111n;
    const chatId = 222n;
    const messageId = 333;
    const messageAt = new Date('2025-03-24T12:00:00.000Z');

    await insertIncomingTelegramMessage({
      userId,
      chatId,
      messageId,
      messageAt,
    });

    const rows = await db
      .select()
      .from(incomingTelegramMessages)
      .where(eq(incomingTelegramMessages.messageId, messageId));

    expect(rows).toHaveLength(1);
    expect(rows[0].userId).toBe(userId);
    expect(rows[0].chatId).toBe(chatId);
    expect(rows[0].messageId).toBe(messageId);
    expect(rows[0].messageAt?.toISOString()).toBe(messageAt.toISOString());
  });

  test('allows null user id', async () => {
    const messageId = 444;

    await insertIncomingTelegramMessage({
      userId: null,
      chatId: 999n,
      messageId,
      messageAt: new Date('2025-03-24T13:00:00.000Z'),
    });

    const rows = await db
      .select()
      .from(incomingTelegramMessages)
      .where(eq(incomingTelegramMessages.messageId, messageId));

    expect(rows).toHaveLength(1);
    expect(rows[0].userId).toBeNull();
  });
});
