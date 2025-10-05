import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

let dbInstance: ReturnType<typeof drizzle> | null = null;

function getDbInstance() {
  if (dbInstance) return dbInstance;

  const url = process.env.DATABASE_URL;

  if (!url || url === 'undefined') {
    throw new Error(
      'Database not configured. Please set DATABASE_URL in your environment variables.'
    );
  }

  const client = postgres(url, { prepare: false });
  dbInstance = drizzle(client, { schema });
  return dbInstance;
}

// Create a lazy proxy that only initializes when methods are called
export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(target, prop) {
    // Prevent promise unwrapping during static analysis
    if (prop === 'then') return undefined;
    
    // Get the actual db instance only when a method is called
    const instance = getDbInstance();
    const value = instance[prop as keyof typeof instance];
    
    // Bind methods to the instance
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  }
});