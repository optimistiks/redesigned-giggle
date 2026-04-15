import { db } from '@/layers/shared/db/client';
import { grammySessions } from '@/layers/shared/db/schema';

import { createGrammySessionStorageAdapter } from '@/layers/shared/lib/grammy-session-storage-adapter';

export function createSessionStorage() {
  return createGrammySessionStorageAdapter(db, grammySessions);
}
