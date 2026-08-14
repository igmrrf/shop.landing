import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not defined');
}

const globalForDatabase = globalThis as unknown as {
  databaseClient: postgres.Sql | undefined;
};

const databaseClient =
  globalForDatabase.databaseClient ??
  postgres(connectionString, {
    max: process.env.NODE_ENV === 'production' ? 10 : 1,
    ssl: 'require',
  });

if (process.env.NODE_ENV !== 'production') {
  globalForDatabase.databaseClient = databaseClient;
}

export const db = drizzle(databaseClient, { schema });
export { databaseClient, schema };
