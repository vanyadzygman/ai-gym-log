import { PrismaPg } from '@prisma/adapter-pg';
import { attachDatabasePool } from '@vercel/functions';
import { Pool } from 'pg';
import { PrismaClient } from '../../generated/prisma/client';

/**
 * One pool of connections per server instance. In production the address points to the pooler of
 * Neon. On Vercel attachDatabasePool closes idle connections before a function instance is paused,
 * elsewhere it does nothing.
 */
export function createPrisma(connectionString: string) {
  const pool = new Pool({ connectionString });
  attachDatabasePool(pool);
  return new PrismaClient({ adapter: new PrismaPg(pool, { disposeExternalPool: true }) });
}

export type { PrismaClient };
