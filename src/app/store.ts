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

import { authApi } from '@/features/auth/authApi';
import authReducer from '@/features/auth/authSlice';
import favouritesReducer from '@/features/favourites/favouritesSlice';
import { mealsApi } from '@/features/meals/mealsApi';

const rootReducer = combineReducers({
  auth: authReducer,
  favourites: favouritesReducer,
  [mealsApi.reducerPath]: mealsApi.reducer,
  [authApi.reducerPath]: authApi.reducer,
});

/**
 * Only the favourites slice is persisted (AsyncStorage). The auth token is intentionally
 * NOT persisted here — it lives in secure storage (Keychain/Keystore). API caches are
 * ephemeral and excluded too.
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
    })
      .concat(mealsApi.middleware)
      .concat(authApi.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
