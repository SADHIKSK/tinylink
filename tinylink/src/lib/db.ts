import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }, // needed for Neon
});

export async function query<T = any>(text: string, params?: any[]): Promise<string> {
    return pool.query(text, params);
}