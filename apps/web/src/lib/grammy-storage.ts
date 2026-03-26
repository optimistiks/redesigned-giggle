import { db } from '@/lib/db/client';
import { drizzleSessionStorage } from '@/lib/drizzle-session-storage';
import type { SessionData } from '@/lib/grammy-session-data';

export function createSessionStorage() {
  return drizzleSessionStorage<SessionData>(db);
}
