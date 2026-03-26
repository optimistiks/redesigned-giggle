import 'server-only';

import { neon } from '@neondatabase/serverless';

import { env } from '@/lib/env';

export const client = neon(env.DATABASE_URL);
