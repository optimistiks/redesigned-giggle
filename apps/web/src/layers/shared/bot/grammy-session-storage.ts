import { createGrammySessionStorageAdapter } from '@/layers/shared/bot/grammy-session-storage-adapter';
import { db } from '@/layers/shared/db/client';
import { grammySessions } from '@/layers/shared/db/schema';

export function createSessionStorage() {
  return createGrammySessionStorageAdapter(db, grammySessions);
}
