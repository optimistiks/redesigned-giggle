import { parse, validate } from '@tma.js/init-data-node';
import { NextResponse } from 'next/server';

import { meResponseSchema } from '@/lib/api/me-response';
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
    validate(initDataRaw, env.BOT_TOKEN);
  } catch {
    return NextResponse.json(
      { error: 'Init data validation failed' },
      { status: 401 },
    );
  }

  let parsed: ReturnType<typeof parse>;
  try {
    parsed = parse(initDataRaw);
  } catch {
    return NextResponse.json(
      { error: 'Init data parsing failed' },
      { status: 400 },
    );
  }

  if (!parsed.user) {
    return NextResponse.json(
      { error: 'User not present in init data' },
      { status: 404 },
    );
  }

  const checked = meResponseSchema.safeParse({ user: parsed.user });
  if (!checked.success) {
    return NextResponse.json(
      { error: 'Response serialization failed' },
      { status: 500 },
    );
  }

  return NextResponse.json(checked.data);
}
