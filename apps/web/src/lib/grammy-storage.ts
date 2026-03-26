import 'server-only';

import { PsqlAdapter } from '@grammyjs/storage-psql';
import { Client } from '@neondatabase/serverless';
import { type StorageAdapter } from 'grammy';

import { env } from '@/lib/env';
import { type SessionData } from '@/lib/grammy-session-data';

export type { SessionData } from '@/lib/grammy-session-data';

const GRAMMY_SESSION_TABLE = 'grammy_sessions';

export async function createSessionStorage(): Promise<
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
