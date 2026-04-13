import { parse, validate, type ValidateOptions } from '@tma.js/init-data-node';

import { meResponseSchema, type MeResponse } from '@/lib/api/me-response';

export class InitDataParseError extends Error {
  constructor() {
    super('Init data parsing failed');
    this.name = 'InitDataParseError';
  }
}

export class InitDataUserMissingError extends Error {
  constructor() {
    super('User not present in init data');
    this.name = 'InitDataUserMissingError';
  }
}

export class InitDataResponseShapeError extends Error {
  constructor() {
    super('Response serialization failed');
    this.name = 'InitDataResponseShapeError';
  }
}

/**
 * Validates Telegram init data, parses it, and returns `{ user }` for `/api/me`.
 * Throws on invalid signature, expiry, parse failure, missing user, or Zod mismatch.
 */
export function parseValidatedMeInitData(
  initDataRaw: string,
  botToken: string,
  validateOptions?: ValidateOptions,
): MeResponse {
  validate(initDataRaw, botToken, validateOptions);

  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(initDataRaw);
  } catch {
    throw new InitDataParseError();
  }

  if (!parsed.user) {
    throw new InitDataUserMissingError();
  }

  const checked = meResponseSchema.safeParse({ user: parsed.user });
  if (!checked.success) {
    throw new InitDataResponseShapeError();
  }

  return checked.data;
}
