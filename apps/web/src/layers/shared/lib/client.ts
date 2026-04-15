import 'server-only';

import { attachDatabasePool } from '@vercel/functions';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import { env } from '@/layers/shared/config/env';

import { schema } from './schema';

const pool = new Pool({ connectionString: env.DATABASE_URL });
attachDatabasePool(pool);

export const db = drizzle({ client: pool, schema });
