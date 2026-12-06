import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from '@/app/store';

const selectFavouritesMap = (state: RootState) => state.favourites.items;

/** Favourites as a list, newest first — used by the Favourites tab. */
export const selectFavouritesList = createSelector(selectFavouritesMap, (items) =>
  Object.values(items).sort((a, b) => b.addedAt - a.addedAt),
);

export const selectFavouriteById = (id: string) => (state: RootState) =>
  state.favourites.items[id];

export const selectIsFavourite = (id: string) => (state: RootState) =>
  Boolean(state.favourites.items[id]);
