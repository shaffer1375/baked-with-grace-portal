// lib/supabaseClient.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Read env vars without non-null assertions so we can provide clearer errors
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
	// Fail fast on the server so deployments surface the problem early.
	if (typeof window === 'undefined') {
		throw new Error(
			'Missing environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required.'
		);
	}
	// In the browser, warn instead of throwing (prevents breaking dev overlays unexpectedly)
	// but developers should still ensure the env vars are defined.
	// eslint-disable-next-line no-console
	console.warn('Supabase env vars are not set: some features may not work as expected.');
}

declare global {
	// allow attaching the client to globalThis for HMR/dev so multiple instances aren't created
	// eslint-disable-next-line no-var
	var __supabase: SupabaseClient | undefined;
}

// Create a single client instance in the browser (HMR-friendly). On the server, always
// create a new client instance (safe for serverless / edge environments).
const _supabase: SupabaseClient = typeof window !== 'undefined'
	? ((globalThis as any).__supabase ??= createClient(supabaseUrl ?? '', supabaseAnonKey ?? ''))
	: createClient(supabaseUrl ?? '', supabaseAnonKey ?? '');

export const supabase = _supabase;

/**
 * Create a fresh Supabase client for browser usage.
 * Useful when you need an isolated client (for example, per-request auth flows).
 */
export const createBrowserClient = (url = supabaseUrl, anonKey = supabaseAnonKey) => {
	if (!url || !anonKey) {
		throw new Error('Cannot create Supabase client: missing url or anon key.');
	}
	return createClient(url, anonKey);
};
