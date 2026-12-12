import { File } from 'expo-file-system';

import { supabase } from '@/lib/supabase';

const BUCKET = 'recipe-photos';
const SIGNED_URL_TTL = 60 * 60; // 1 hour

/** Upload a local image file to the user's folder in the recipe-photos bucket. */
export const uploadPhoto = async (
  localUri: string,
  userId: string,
  mealId: string,
): Promise<string> => {
  const path = `${userId}/${mealId}.jpg`;
  const bytes = await new File(localUri).arrayBuffer();
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType: 'image/jpeg', upsert: true });
  if (error) {
    throw error;
  }
  return path;
};

/** Create a temporary signed URL to display a private cloud photo. */
export const getSignedPhotoUrl = async (path: string): Promise<string | undefined> => {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL);
  return error ? undefined : data?.signedUrl;
};

/** Remove a cloud photo. Safe to call even if it's already gone. */
export const removeCloudPhoto = async (path: string): Promise<void> => {
  await supabase.storage.from(BUCKET).remove([path]);
};
