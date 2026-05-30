import { meResponseSchema } from '@/layers/features/me'
import { env } from '@/layers/shared/config/env'
import {
  InitDataParseError,
  InitDataUserMissingError,
  getValidatedInitDataUser,
} from '@/layers/shared/lib/validate-init-data'

const TMA_AUTH_PREFIX = /^tma\s+/i

export function handleMeGet(request: Request): Response {
  const auth = request.headers.get('authorization')
  if (!auth || !TMA_AUTH_PREFIX.test(auth)) {
    return Response.json(
      {
        error:
          'Missing or invalid Authorization header (expected tma <initData>)',
      },
      { status: 400 },
    )
  }

  const initDataRaw = auth.replace(TMA_AUTH_PREFIX, '').trim()
  if (!initDataRaw) {
    return Response.json(
      { error: 'Empty init data in Authorization header' },
      { status: 400 },
    )
  }

  try {
    const user = getValidatedInitDataUser(initDataRaw, env.BOT_TOKEN)
    const checked = meResponseSchema.safeParse({ user })
    if (!checked.success) {
      return Response.json(
        { error: 'Response serialization failed' },
        { status: 500 },
      )
    }
    return Response.json(checked.data)
  } catch (e) {
    if (e instanceof InitDataUserMissingError) {
      return Response.json(
        { error: 'User not present in init data' },
        { status: 404 },
      )
    }
    if (e instanceof InitDataParseError) {
      return Response.json(
        { error: 'Init data parsing failed' },
        { status: 400 },
      )
    }
    return Response.json(
      { error: 'Init data validation failed' },
      { status: 401 },
    )
  }
}
