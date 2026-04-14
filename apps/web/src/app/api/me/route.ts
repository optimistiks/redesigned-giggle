import { NextResponse } from 'next/server';

import { meResponseSchema } from '@/lib/api/me-response';
import {
  InitDataParseError,
  InitDataUserMissingError,
  getValidatedInitDataUser,
} from '@/layers/shared/lib/telegram/validate-init-data';
import { env } from '@/layers/shared/lib/env';

const TMA_AUTH_PREFIX = /^tma\s+/i;

export const dynamic = 'force-dynamic';

export function GET(request: Request) {
  const auth = request.headers.get('authorization');
  if (!auth || !TMA_AUTH_PREFIX.test(auth)) {
    return NextResponse.json(
      {
        error:
          'Missing or invalid Authorization header (expected tma <initData>)',
      },
      { status: 400 },
    );
  }

  const initDataRaw = auth.replace(TMA_AUTH_PREFIX, '').trim();
  if (!initDataRaw) {
    return NextResponse.json(
      { error: 'Empty init data in Authorization header' },
      { status: 400 },
    );
  }

  try {
    const user = getValidatedInitDataUser(initDataRaw, env.BOT_TOKEN);
    const checked = meResponseSchema.safeParse({ user });
    if (!checked.success) {
      return NextResponse.json(
        { error: 'Response serialization failed' },
        { status: 500 },
      );
    }
    return NextResponse.json(checked.data);
  } catch (e) {
    if (e instanceof InitDataUserMissingError) {
      return NextResponse.json(
        { error: 'User not present in init data' },
        { status: 404 },
      );
    }
    if (e instanceof InitDataParseError) {
      return NextResponse.json(
        { error: 'Init data parsing failed' },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: 'Init data validation failed' },
      { status: 401 },
    );
  }
}
