import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { AuthUser } from './authSlice';

/** Map a Supabase user to the app's lightweight AuthUser shape. */
export const mapUser = (user: User): AuthUser => {
  const metadata = user.user_metadata ?? {};
  const firstName =
    (metadata.first_name as string) ||
    (metadata.full_name as string) ||
    user.email?.split('@')[0] ||
    'Chef';
  return {
    id: user.id,
    email: user.email ?? '',
    firstName,
    avatarUrl: (metadata.avatar_url as string) || undefined,
  };
};

/**
 * Thin wrapper around Supabase Auth so screens don't import the client directly.
 */
export const authService = {
  signIn: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),

  signUp: (email: string, password: string, firstName?: string) =>
    supabase.auth.signUp({
      email,
      password,
      options: firstName
        ? { data: { first_name: firstName, full_name: firstName } }
        : undefined,
    }),

  signOut: () => supabase.auth.signOut(),

  onAuthStateChange: (
    callback: (event: AuthChangeEvent, session: Session | null) => void,
  ) => supabase.auth.onAuthStateChange(callback),

  updateFirstName: (firstName: string) =>
    supabase.auth.updateUser({
      data: { first_name: firstName, full_name: firstName },
    }),

  /** Save (or clear, with null) the profile photo URL on the user's metadata. */
  updateAvatar: (avatarUrl: string | null) =>
    supabase.auth.updateUser({
      data: { avatar_url: avatarUrl },
    }),
};
