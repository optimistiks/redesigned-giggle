import {
  ExpiredError,
  sign,
  SignatureInvalidError,
} from '@tma.js/init-data-node';
import { describe, expect, test } from 'vitest';

import { getValidatedInitDataUser } from './validate-init-data';

const BOT_TOKEN = '123456:AA-test-token-for-validate-init-data';

describe('getValidatedInitDataUser', () => {
  test('accepts freshly signed init data and returns user', () => {
    const raw = sign(
      { user: { id: 42, first_name: 'Unit' } },
      BOT_TOKEN,
      new Date(),
    );

    const user = getValidatedInitDataUser(raw, BOT_TOKEN);

    expect(user.id).toBe(42);
    expect(user.first_name).toBe('Unit');
  });

  test('rejects tampered hash with SignatureInvalidError', () => {
    const raw = sign(
      { user: { id: 1, first_name: 'A' } },
      BOT_TOKEN,
      new Date(),
    );
    const tampered = raw.replace(
      /hash=[^&]*/,
      'hash=deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
    );

    try {
      getValidatedInitDataUser(tampered, BOT_TOKEN);
      expect.fail('expected validate to throw');
    } catch (e) {
      expect(SignatureInvalidError.is(e)).toBe(true);
    }
  });

  test('rejects expired init data with ExpiredError', () => {
    const old = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
    const raw = sign({ user: { id: 2, first_name: 'Old' } }, BOT_TOKEN, old);

    try {
      getValidatedInitDataUser(raw, BOT_TOKEN);
      expect.fail('expected validate to throw');
    } catch (e) {
      expect(ExpiredError.is(e)).toBe(true);
    }
  });
});
