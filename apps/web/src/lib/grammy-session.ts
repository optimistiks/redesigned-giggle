import 'server-only';

import { PsqlAdapter } from '@grammyjs/storage-psql';
import { Client } from '@neondatabase/serverless';
import {
  enhanceStorage,
  type Enhance,
  type StorageAdapter,
} from 'grammy';

import { env } from '@/lib/env';

/** Per-chat fragment: last bot-visible message id per Telegram user id (string keys for JSON). */
export type PocSessionFragment = {
  lastMessageIdByUser: Record<string, number>;
};

const GRAMMY_SESSION_TABLE = 'grammy_sessions';

/**
 * grammY's enhanceStorage throws if `migrations` has no keys ("No migrations given!").
 * A no-op version-1 migration enables the enhancer until real migrations are added.
 */
export const sessionMigrations = {
  1: (data: PocSessionFragment): PocSessionFragment => data,
} as const;

export function createEnhancedSessionStorage(
  base: StorageAdapter<PocSessionFragment>,
): StorageAdapter<PocSessionFragment> {
  return enhanceStorage<PocSessionFragment>({
    // PsqlAdapter stores plain JSON; compatStorage inside enhanceStorage wraps legacy rows.
    storage: base as unknown as StorageAdapter<Enhance<PocSessionFragment>>,
    migrations: sessionMigrations,
  });
}

export async function createNeonPsqlSessionStorage(): Promise<
  StorageAdapter<PocSessionFragment>
> {
  const client = new Client({ connectionString: env.DATABASE_URL });
  await client.connect();
  const base = (await PsqlAdapter.create({
    tableName: GRAMMY_SESSION_TABLE,
    // Neon’s Client is a pg-compatible drop-in; types differ slightly on connect().
    client: client as never,
  })) as StorageAdapter<PocSessionFragment>;
  return createEnhancedSessionStorage(base);
}
