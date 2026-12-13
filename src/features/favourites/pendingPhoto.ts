import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * On Android the OS can destroy the app while the camera/gallery is open (to reclaim memory),
 * which reloads the whole JS app when it returns — so the callback that saves the picked photo
 * never runs. We remember which favourite a pick was started for here (it survives the reload)
 * and recover the result on next launch via `ImagePicker.getPendingResultAsync()`.
 */
const KEY = 'rasa-pending-note-photo';

export const setPendingNotePhoto = (mealId: string): Promise<void> =>
  AsyncStorage.setItem(KEY, mealId);

export const clearPendingNotePhoto = (): Promise<void> => AsyncStorage.removeItem(KEY);

/** Read and clear the pending meal id (so a recovery only ever happens once). */
export const consumePendingNotePhoto = async (): Promise<string | null> => {
  const mealId = await AsyncStorage.getItem(KEY);
  if (mealId) {
    await AsyncStorage.removeItem(KEY);
  }
  return mealId;
};
