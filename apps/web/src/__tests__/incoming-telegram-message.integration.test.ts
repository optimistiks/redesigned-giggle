import { resolve } from 'path';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { insertIncomingTelegramMessage } from '@/lib/db/insert-incoming-telegram-message';
import * as schema from '@/lib/db/schema';
import { incomingTelegramMessages } from '@/lib/db/schema';

describe('insertIncomingTelegramMessage (PGlite)', () => {
  let client: PGlite;
  let db: PgliteDatabase<typeof schema>;

  beforeAll(async () => {
    client = new PGlite();
    db = drizzle({ client, schema });
    await migrate(db, {
      migrationsFolder: resolve(__dirname, '../../drizzle'),
    });
  });

  afterAll(async () => {
    await client.close();
  });

  test('persists user id, chat id, message id, and message time', async () => {
    const userId = 111n;
    const chatId = 222n;
    const messageId = 333;
    const messageAt = new Date('2025-03-24T12:00:00.000Z');

    await insertIncomingTelegramMessage(db, {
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

    await insertIncomingTelegramMessage(db, {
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
