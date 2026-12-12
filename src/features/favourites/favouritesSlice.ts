import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * A favourite stores a lightweight meal summary (so the Favourites tab renders without
 * a network call) plus the personal note & photo from the twist feature.
 */
export interface FavouriteMeal {
  id: string;
  name: string;
  thumbnail: string;
  note?: string;
  /** Local file URI of the attached photo, copied into app storage so it survives restarts. */
  photoUri?: string;
  addedAt: number;
}

export interface FavouritesState {
  items: Record<string, FavouriteMeal>;
  /** Status of the initial load from the cloud (local cache shows immediately regardless). */
  status: 'idle' | 'loading' | 'error';
}

const initialState: FavouritesState = {
  items: {},
  status: 'idle',
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    /** Replace the whole set — used when hydrating from the cloud (or clearing on logout). */
    hydrate: (state, action: PayloadAction<Record<string, FavouriteMeal>>) => {
      state.items = action.payload;
      state.status = 'idle';
    },
    setStatus: (state, action: PayloadAction<FavouritesState['status']>) => {
      state.status = action.payload;
    },
    addFavourite: (
      state,
      action: PayloadAction<{ id: string; name: string; thumbnail: string }>,
    ) => {
      const { id } = action.payload;
      if (!state.items[id]) {
        state.items[id] = { ...action.payload, addedAt: Date.now() };
      }
    },
    removeFavourite: (state, action: PayloadAction<string>) => {
      delete state.items[action.payload];
    },
    toggleFavourite: (
      state,
      action: PayloadAction<{ id: string; name: string; thumbnail: string }>,
    ) => {
      const { id } = action.payload;
      if (state.items[id]) {
        delete state.items[id];
      } else {
        state.items[id] = { ...action.payload, addedAt: Date.now() };
      }
    },
    setNote: (state, action: PayloadAction<{ id: string; note: string }>) => {
      const item = state.items[action.payload.id];
      if (item) {
        item.note = action.payload.note;
      }
    },
    setPhoto: (state, action: PayloadAction<{ id: string; photoUri: string }>) => {
      const item = state.items[action.payload.id];
      if (item) {
        item.photoUri = action.payload.photoUri;
      }
    },
    removePhoto: (state, action: PayloadAction<string>) => {
      const item = state.items[action.payload];
      if (item) {
        delete item.photoUri;
      }
    },
  },
});

export const {
  hydrate,
  setStatus,
  addFavourite,
  removeFavourite,
  toggleFavourite,
  setNote,
  setPhoto,
  removePhoto,
} = favouritesSlice.actions;
export default favouritesSlice.reducer;
