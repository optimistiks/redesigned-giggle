import 'server-only';

import { PsqlAdapter } from '@grammyjs/storage-psql';
import { Client } from '@neondatabase/serverless';
import { type StorageAdapter } from 'grammy';

import { env } from '@/lib/env';

/** Per-chat session: last message id per Telegram user id (string keys for JSON). */
export type SessionData = {
  lastMessageIdByUser: Record<string, number>;
};

const GRAMMY_SESSION_TABLE = 'grammy_sessions';

export async function createNeonPsqlSessionStorage(): Promise<
  StorageAdapter<SessionData>
> {
  const client = new Client({ connectionString: env.DATABASE_URL });
  await client.connect();
  return (await PsqlAdapter.create({
    tableName: GRAMMY_SESSION_TABLE,
    // Neon’s Client is a pg-compatible drop-in; types differ slightly on connect().
    client: client as never,
  })) as StorageAdapter<SessionData>;
}
