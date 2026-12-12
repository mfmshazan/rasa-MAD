/**
 * Centralised, typed access to public environment variables.
 *
 * Expo inlines any `EXPO_PUBLIC_*` variable from `.env` at build time. The Supabase
 * anon key is safe to ship in the client (it is protected by Row-Level Security), but we
 * still keep it in `.env` (git-ignored) rather than hard-coding it.
 */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

/** True once the Supabase project has been configured via `.env`. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
