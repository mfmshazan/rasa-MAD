import { supabase } from '@/lib/supabase';
import type { AppDispatch, RootState } from '@/app/store';
import {
  addFavourite,
  hydrate,
  removeFavourite,
  removePhoto as removePhotoLocal,
  setNote,
  setPhoto,
  setStatus,
  type FavouriteMeal,
} from './favouritesSlice';
import { deletePhoto } from './imageStorage';
import { getSignedPhotoUrl, removeCloudPhoto, uploadPhoto } from './photoStorage';

interface FavouriteRow {
  meal_id: string;
  name: string;
  thumbnail: string | null;
  note: string | null;
  photo_path: string | null;
  created_at: string;
}

const rowToFavourite = (row: FavouriteRow): FavouriteMeal => ({
  id: row.meal_id,
  name: row.name,
  thumbnail: row.thumbnail ?? '',
  note: row.note ?? undefined,
  photoPath: row.photo_path ?? undefined,
  addedAt: Date.parse(row.created_at) || Date.now(),
});

/** Load the signed-in user's favourites from Supabase into the local cache. */
export const loadFavourites = () => async (dispatch: AppDispatch) => {
  dispatch(setStatus('loading'));
  const { data, error } = await supabase
    .from('favourites')
    .select('meal_id, name, thumbnail, note, photo_path, created_at');

  if (error) {
    // Keep whatever is cached locally (offline-friendly) and surface the error state.
    dispatch(setStatus('error'));
    return;
  }

  // Resolve a displayable signed URL for any cloud photos.
  const favourites = await Promise.all(
    (data as FavouriteRow[]).map(async (row) => {
      const favourite = rowToFavourite(row);
      if (row.photo_path) {
        favourite.photoUri = await getSignedPhotoUrl(row.photo_path);
      }
      return favourite;
    }),
  );

  const items: Record<string, FavouriteMeal> = {};
  favourites.forEach((favourite) => {
    items[favourite.id] = favourite;
  });
  dispatch(hydrate(items));
};

/** Clear local favourites (e.g. on sign-out). */
export const clearFavourites = () => (dispatch: AppDispatch) => {
  dispatch(hydrate({}));
};

/** Toggle a favourite with an optimistic local update, then write through to Supabase. */
export const toggleFavourite =
  (meal: { id: string; name: string; thumbnail: string }) =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    const exists = Boolean(getState().favourites.items[meal.id]);

    if (exists) {
      const previous = getState().favourites.items[meal.id];
      dispatch(removeFavourite(meal.id));
      const { error } = await supabase.from('favourites').delete().eq('meal_id', meal.id);
      if (error) {
        dispatch(addFavourite(meal)); // rollback
      } else {
        // Delete succeeded — clean up the attached photo so no file/object is orphaned.
        deletePhoto(previous?.photoUri);
        if (previous?.photoPath) {
          await removeCloudPhoto(previous.photoPath);
        }
      }
    } else {
      dispatch(addFavourite(meal));
      const { error } = await supabase
        .from('favourites')
        .insert({ meal_id: meal.id, name: meal.name, thumbnail: meal.thumbnail });
      if (error) {
        dispatch(removeFavourite(meal.id)); // rollback
      }
    }
  };

/** Save a personal note on a favourite (optimistic local update + cloud write). */
export const saveNote =
  (id: string, note: string) => async (dispatch: AppDispatch) => {
    dispatch(setNote({ id, note }));
    await supabase.from('favourites').update({ note }).eq('meal_id', id);
  };

/**
 * Attach a photo: show the local copy immediately, upload it to Supabase Storage, then
 * record the object path on the favourite row. Local copy is kept for offline display.
 */
export const savePhoto =
  (id: string, localUri: string) =>
  async (dispatch: AppDispatch, getState: () => RootState) => {
    // Clean up the previous local copy (if any) before showing the new one.
    deletePhoto(getState().favourites.items[id]?.photoUri);
    dispatch(setPhoto({ id, photoUri: localUri }));
    const userId = getState().auth.user?.id;
    if (!userId) {
      return;
    }
    try {
      const path = await uploadPhoto(localUri, userId, id);
      await supabase.from('favourites').update({ photo_path: path }).eq('meal_id', id);
      dispatch(setPhoto({ id, photoUri: localUri, photoPath: path }));
    } catch {
      // Upload failed (e.g. offline) — keep the local photo; it will need a re-save to sync.
    }
  };

/** Remove a favourite's photo from the device, cloud storage and the database row. */
export const removePhoto =
  (id: string) => async (dispatch: AppDispatch, getState: () => RootState) => {
    const item = getState().favourites.items[id];
    deletePhoto(item?.photoUri);
    dispatch(removePhotoLocal(id));
    if (item?.photoPath) {
      await removeCloudPhoto(item.photoPath);
    }
    await supabase.from('favourites').update({ photo_path: null }).eq('meal_id', id);
  };
