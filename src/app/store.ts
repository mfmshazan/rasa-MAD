import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from 'redux-persist';

import authReducer from '@/features/auth/authSlice';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import { mealsApi } from '@/features/meals/mealsApi';

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  [mealsApi.reducerPath]: mealsApi.reducer,
});

/**
 * Only the favourites slice is persisted (AsyncStorage) so it is available offline. The auth
 * session is handled by Supabase and stored in secure storage (Keychain/Keystore), not here.
 * API caches are ephemeral and excluded too.
 */
const persistConfig = {
  key: 'rasa-root',
  storage: AsyncStorage,
  whitelist: ['favourites'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(mealsApi.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
