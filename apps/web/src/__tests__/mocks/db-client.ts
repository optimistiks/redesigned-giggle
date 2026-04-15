import { resolve } from 'path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';

import { schema } from '@/layers/shared/lib/schema';

const client = new PGlite();
export const db = drizzle({ client, schema });

await migrate(db, {
  migrationsFolder: resolve(process.cwd(), 'drizzle'),
});
