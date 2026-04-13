import { NextResponse } from 'next/server';

import {
  InitDataParseError,
  InitDataResponseShapeError,
  InitDataUserMissingError,
  parseValidatedMeInitData,
} from '@/lib/telegram/validate-init-data';
import { env } from '@/lib/env';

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
    const data = parseValidatedMeInitData(initDataRaw, env.BOT_TOKEN);
    return NextResponse.json(data);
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
    if (e instanceof InitDataResponseShapeError) {
      return NextResponse.json(
        { error: 'Response serialization failed' },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { error: 'Init data validation failed' },
      { status: 401 },
    );
  }
}
