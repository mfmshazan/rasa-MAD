import { File, Paths } from 'expo-file-system';

/**
 * Photos picked from the camera/gallery live in a temporary cache that the OS can clear.
 * To make the twist's photos survive app restarts we copy the picked file into the app's
 * permanent document directory and store THAT uri in the favourites slice.
 */
export const persistPhoto = async (sourceUri: string, mealId: string): Promise<string> => {
  const rawExt = sourceUri.split('.').pop()?.split('?')[0]?.toLowerCase();
  const ext = rawExt && rawExt.length <= 4 ? rawExt : 'jpg';
  const filename = `meal_${mealId}_${Date.now()}.${ext}`;

  const source = new File(sourceUri);
  const destination = new File(Paths.document, filename);

  if (destination.exists) {
    destination.delete();
  }
  source.copySync(destination);
  return destination.uri;
};

/** Removes a previously persisted local photo file. Ignores cloud (http) URLs and missing files. */
export const deletePhoto = (uri?: string): void => {
  if (!uri || !uri.startsWith('file:')) {
    return;
  }
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Non-fatal: the file may have already been removed.
  }
};
