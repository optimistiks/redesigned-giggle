import { grammySessions } from '@/features/grammy-session-storage/schema';
import { db } from '@/lib/db/client';
import {
  drizzleSessionStorage,
  type PgSessionKeyValueTable,
} from '@/lib/drizzle-session-storage';
import type { SessionData } from '@/lib/grammy-session-data';

const sessionTable = grammySessions as PgSessionKeyValueTable;

export function createSessionStorage() {
  return drizzleSessionStorage<SessionData>(sessionTable, db);
}
