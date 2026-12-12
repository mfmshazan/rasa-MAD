import * as SecureStore from 'expo-secure-store';

/**
 * Storage adapter that lets Supabase persist the auth session in the device Keychain/
 * Keystore (via expo-secure-store) instead of AsyncStorage, keeping tokens secure.
 *
 * SecureStore has a per-item size limit (~2KB on Android), and a Supabase session can be
 * larger, so values are split into numbered chunks with a small index entry.
 */
const CHUNK_SIZE = 1800;

const indexKey = (key: string) => `${key}.__chunks`;
const chunkKey = (key: string, i: number) => `${key}.__${i}`;

export const supabaseSecureStorage = {
  async getItem(key: string): Promise<string | null> {
    const countRaw = await SecureStore.getItemAsync(indexKey(key));
    if (countRaw == null) {
      // Fall back to a plain (unchunked) value written by an older build.
      return SecureStore.getItemAsync(key);
    }
    const count = Number(countRaw);
    const parts: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const part = await SecureStore.getItemAsync(chunkKey(key, i));
      if (part == null) {
        return null;
      }
      parts.push(part);
    }
    return parts.join('');
  },

  async setItem(key: string, value: string): Promise<void> {
    // Clear any previous chunks before writing the new value.
    await this.removeItem(key);
    const count = Math.ceil(value.length / CHUNK_SIZE);
    await SecureStore.setItemAsync(indexKey(key), String(count));
    for (let i = 0; i < count; i += 1) {
      const slice = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      await SecureStore.setItemAsync(chunkKey(key, i), slice);
    }
  },

  async removeItem(key: string): Promise<void> {
    const countRaw = await SecureStore.getItemAsync(indexKey(key));
    if (countRaw != null) {
      const count = Number(countRaw);
      for (let i = 0; i < count; i += 1) {
        await SecureStore.deleteItemAsync(chunkKey(key, i));
      }
      await SecureStore.deleteItemAsync(indexKey(key));
    }
    await SecureStore.deleteItemAsync(key);
  },
};
