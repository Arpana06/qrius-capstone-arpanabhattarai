import pg from 'pg';

let pool: pg.Pool | null = null;

function getPool(): pg.Pool {
  if (!pool) {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  }
  return pool;
}
export async function query(sql: string, params: unknown[] = []) {
  const result = await getPool().query(sql, params);
  return result.rows;
}
export async function queryError(sql: string, params: unknown[] = []): Promise<string | undefined> {
  try {
    await getPool().query(sql, params);
    return undefined;
  } catch (error) {
    return (error as { code?: string }).code;
  }
}
export async function closeDb() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}