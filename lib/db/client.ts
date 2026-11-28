import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../../shared/schema';
import { supabase as supabaseClient } from '../supabase-client';

const databaseUrl = process.env.DATABASE_URL;

// Re-export modern Supabase client
export const supabase = supabaseClient;

// Safe Drizzle ORM client initialization
let dbInstance: any = null;

if (databaseUrl && !databaseUrl.includes('YOUR_PASSWORD')) {
  try {
    const client = postgres(databaseUrl, {
      ssl: 'require',
      max: 10,
      prepare: false,
    });
    dbInstance = drizzle(client, { schema });
  } catch (error) {
    console.warn('⚠️ Could not connect to Postgres via Drizzle, fallback to Supabase SDK:', error);
  }
}

// Fallback proxy to avoid crash if db is imported in legacy files
export const db = dbInstance || new Proxy({}, {
  get(_target, prop) {
    console.warn(`⚠️ Warning: Accessing legacy Drizzle ORM db.${String(prop)} without DATABASE_URL. Migrate to Supabase SDK.`);
    return () => Promise.resolve([]);
  }
});
