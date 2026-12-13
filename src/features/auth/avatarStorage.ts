import { File } from 'expo-file-system';

import { supabase } from '@/lib/supabase';

const BUCKET = 'avatars';
const avatarPath = (userId: string) => `${userId}/avatar.jpg`;

/**
 * Upload a profile photo to the public `avatars` bucket (one object per user, overwritten
 * on each change) and return its public URL. A `?v=` cache-buster is appended so the image
 * components fetch the new picture instead of a stale cached copy after a replace.
 */
export const uploadAvatar = async (localUri: string, userId: string): Promise<string> => {
  const bytes = await new File(localUri).arrayBuffer();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(avatarPath(userId), bytes, { contentType: 'image/jpeg', upsert: true });
  if (error) {
    throw error;
  }
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(avatarPath(userId));
  return `${data.publicUrl}?v=${Date.now()}`;
};

/** Remove a user's profile photo from storage. Safe to call even if it's already gone. */
export const removeAvatar = async (userId: string): Promise<void> => {
  await supabase.storage.from(BUCKET).remove([avatarPath(userId)]);
};
