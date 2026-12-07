import { Pool, type PoolConfig } from 'pg';

export type { Pool };

const defaultConnectionString =
  (process.env.NODE_ENV === 'test'
    ? process.env.TEST_DATABASE_URL
    : undefined) ??
  process.env.DATABASE_URL ??
  process.env.TEST_DATABASE_URL ??
  'postgres://postgres:postgres@localhost:5432/enlace_portafolio';

export function createPool(config?: string | PoolConfig): Pool {
  if (typeof config === 'string') {
    return new Pool({ connectionString: config });
  }
  return new Pool({
    connectionString: defaultConnectionString,
    ...config,
  });
}

export const pool = createPool();