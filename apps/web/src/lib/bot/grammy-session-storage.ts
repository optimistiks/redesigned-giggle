import { db } from '@/lib/db/client';

import { createGrammySessionStorageAdapter } from '@/lib/bot/grammy-session-storage-adapter';

export function createSessionStorage() {
  return createGrammySessionStorageAdapter(db);
}
