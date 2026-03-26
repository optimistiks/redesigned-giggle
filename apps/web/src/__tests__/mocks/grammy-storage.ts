import { MemorySessionStorage } from 'grammy';

import { type SessionData } from '@/lib/grammy-session-data';

const storage = new MemorySessionStorage<SessionData>();

export type { SessionData } from '@/lib/grammy-session-data';

export async function createSessionStorage() {
  return storage;
}

/** Clears in-memory sessions between unit tests (see `setup-unit.ts`). */
export function clearGrammySessionStorageForTests() {
  for (const key of storage.readAllKeys()) {
    storage.delete(key);
  }
}
