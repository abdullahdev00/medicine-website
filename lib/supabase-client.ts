/**
 * Supabase Client Singleton - Prevents multiple client instances
 * Works with both legacy anon keys and modern sb_publishable keys.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

// Singleton instances
let supabaseInstance: SupabaseClient<Database> | null = null;
let supabaseServerInstance: SupabaseClient<Database> | null = null;

const getUrl = (): string => process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const getAnonKey = (): string =>
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  '';

/**
 * Get or create Supabase client instance (Client-side / Public)
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (supabaseInstance) {
    return supabaseInstance;
  }

  const supabaseUrl = getUrl();
  const supabaseAnonKey = getAnonKey();

  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️ Missing Supabase environment variables');
  }

  supabaseInstance = createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: typeof window !== 'undefined',
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
    global: {
      headers: {
        'X-Client-Info': 'medicine-website',
      },
    },
  });

  return supabaseInstance;
}

/**
 * Get Supabase client for server-side operations
 * Falls back safely to publishable/anon key if service role key is not configured.
 */
export function getSupabaseServerClient(): SupabaseClient<Database> {
  if (supabaseServerInstance) {
    return supabaseServerInstance;
  }

  const supabaseUrl = getUrl();
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    getAnonKey();

  supabaseServerInstance = createClient<Database>(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseServerInstance;
}

/**
 * Reset client instance (for testing or logout)
 */
export function resetSupabaseClient(): void {
  if (supabaseInstance) {
    supabaseInstance.auth.signOut();
    supabaseInstance = null;
  }
}

// Export default client
export const supabase = getSupabaseClient();
