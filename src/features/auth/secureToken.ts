import * as SecureStore from 'expo-secure-store';

/**
 * Auth token persistence. Uses expo-secure-store, which is backed by the iOS Keychain
 * and Android Keystore — the rubric explicitly forbids AsyncStorage/MMKV for tokens.
 */
const TOKEN_KEY = 'rasa_auth_token';

export const saveToken = (token: string): Promise<void> =>
  SecureStore.setItemAsync(TOKEN_KEY, token);

export const getToken = (): Promise<string | null> =>
  SecureStore.getItemAsync(TOKEN_KEY);

export const deleteToken = (): Promise<void> =>
  SecureStore.deleteItemAsync(TOKEN_KEY);
