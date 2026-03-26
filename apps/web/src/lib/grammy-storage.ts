import 'server-only';

import { type StorageAdapter } from 'grammy';

import { client } from '@/lib/db/neon-http-client';
import { type SessionData } from '@/lib/grammy-session-data';
import { neonHttpSessionStorage } from '@/lib/neon-http-session-storage';

export type { SessionData } from '@/lib/grammy-session-data';

const GRAMMY_SESSION_TABLE = 'grammy_sessions';

export function createSessionStorage(): StorageAdapter<SessionData> {
  return neonHttpSessionStorage<SessionData>(client, {
    tableName: GRAMMY_SESSION_TABLE,
  });
}
