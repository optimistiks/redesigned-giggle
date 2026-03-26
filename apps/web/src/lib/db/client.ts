import 'server-only';

import { drizzle } from 'drizzle-orm/neon-http';

import { client } from '@/lib/db/neon-http-client';

import * as schema from './schema';

export const db = drizzle({ client, schema });
