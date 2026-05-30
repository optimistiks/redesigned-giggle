import { parse, validate } from '@tma.js/init-data-node'
import type { User, ValidateOptions } from '@tma.js/init-data-node'

export class InitDataParseError extends Error {
  constructor() {
    super('Init data parsing failed')
    this.name = 'InitDataParseError'
  }
}

export class InitDataUserMissingError extends Error {
  constructor() {
    super('User not present in init data')
    this.name = 'InitDataUserMissingError'
  }
}

/**
 * Validates Telegram init data with the bot token, parses it, and returns the `user` field.
 * Throws on invalid signature or expiry (from `validate`), parse failure, or missing user.
 */
export function getValidatedInitDataUser(
  initDataRaw: string,
  botToken: string,
  validateOptions?: ValidateOptions,
): User {
  validate(initDataRaw, botToken, validateOptions)

  let parsed: ReturnType<typeof parse>
  try {
    parsed = parse(initDataRaw)
  } catch {
    throw new InitDataParseError()
  }

  if (!parsed.user) {
    throw new InitDataUserMissingError()
  }

  return parsed.user
}
