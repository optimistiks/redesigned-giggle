import { createGrammySessionStorageAdapter } from '@/layers/shared/lib/grammy-session-storage-adapter';
import { db } from '@/layers/shared/lib/client';
import { grammySessions } from '@/layers/shared/lib/schema';

export function createSessionStorage() {
  return createGrammySessionStorageAdapter(db, grammySessions);
}
