import { createGrammySessionStorageAdapter } from '@/lib/bot/grammy-session-storage-adapter';
import { db } from '@/lib/db/client';
import { grammySessions } from '@/lib/db/schema';

export function createSessionStorage() {
  return createGrammySessionStorageAdapter(db, grammySessions);
}
