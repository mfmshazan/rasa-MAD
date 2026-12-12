import { supabase } from '@/lib/supabase';
import type { AppDispatch, RootState } from '@/app/store';
import {
  addFavourite,
  hydrate,
  removeFavourite,
  setNote,
  setStatus,
  type FavouriteMeal,
} from './favouritesSlice';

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
  // photo_path (cloud photo) is wired up in the storage step; local photoUri stays device-only.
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

  const items: Record<string, FavouriteMeal> = {};
  (data as FavouriteRow[]).forEach((row) => {
    items[row.meal_id] = rowToFavourite(row);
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
      dispatch(removeFavourite(meal.id));
      const { error } = await supabase.from('favourites').delete().eq('meal_id', meal.id);
      if (error) {
        dispatch(addFavourite(meal)); // rollback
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
