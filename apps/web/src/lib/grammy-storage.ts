import { grammySessions } from '@/features/grammy-session-storage/schema';
import { db } from '@/lib/db/client';
import {
  drizzleSessionStorage,
  type SessionKeyValueTable,
} from '@/lib/drizzle-session-storage';
import type { SessionData } from '@/lib/grammy-session-data';
import type { StorageAdapter } from 'grammy';

export function createSessionStorage(): StorageAdapter<SessionData> {
  return drizzleSessionStorage(
    grammySessions as SessionKeyValueTable,
    db,
  ) as StorageAdapter<SessionData>;
}
