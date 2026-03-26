import { afterEach } from 'vitest';

import { clearGrammySessionStorageForTests } from './mocks/grammy-storage';

afterEach(() => {
  clearGrammySessionStorageForTests();
});
