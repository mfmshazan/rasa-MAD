import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import { Button, Icon } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import { selectFavouriteById } from '../selectors';
import { removePhoto, setPhoto } from '../favouritesSlice';
import { saveNote } from '../favouritesThunks';
import { deletePhoto, persistPhoto } from '../imageStorage';

interface NoteEditorProps {
  mealId: string;
}

/**
 * The twist feature: attach a personal note and a photo (camera or gallery) to a favourite.
 * Note + photo persist via the favourites slice (and the copied file), are shown here and
 * on the Details screen, and can be edited or removed. Permission denial is handled gracefully.
 */
export const NoteEditor = ({ mealId }: NoteEditorProps) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const favourite = useAppSelector(selectFavouriteById(mealId));
  // The editor only mounts once a meal is favourited, so seeding the draft from the
  // stored note at mount time is enough — no syncing effect needed.
  const [noteDraft, setNoteDraft] = useState(favourite?.note ?? '');

  if (!favourite) {
    return null;
  }

  const noteChanged = noteDraft.trim() !== (favourite.note ?? '');

  const handleSaveNote = () => {
    dispatch(saveNote(mealId, noteDraft.trim()));
  };

  const permissionDeniedAlert = (kind: 'Camera' | 'Photo library') => {
    Alert.alert(
      `${kind} access needed`,
      `Rasa needs ${kind.toLowerCase()} permission to attach a photo. You can enable it in Settings.`,
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open settings', onPress: () => Linking.openSettings() },
      ],
    );
  };

  const applyPickedPhoto = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !result.assets?.[0]) {
      return;
    }
    try {
      // Remove any previous photo file before saving the new one.
      deletePhoto(favourite.photoUri);
      const storedUri = await persistPhoto(result.assets[0].uri, mealId);
      dispatch(setPhoto({ id: mealId, photoUri: storedUri }));
    } catch {
      Alert.alert('Could not save photo', 'Something went wrong while saving the image.');
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      permissionDeniedAlert('Camera');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    await applyPickedPhoto(result);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      permissionDeniedAlert('Photo library');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    await applyPickedPhoto(result);
  };

  const handleRemovePhoto = () => {
    deletePhoto(favourite.photoUri);
    dispatch(removePhoto(mealId));
  };

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Icon name="edit-3" size={18} color={theme.colors.primary} />
        <Text style={[theme.typography.title, { color: theme.colors.text }]}>
          Your note & photo
        </Text>
      </View>

      <TextInput
        placeholder="Add a personal note (e.g. 'add extra chilli')…"
        placeholderTextColor={theme.colors.textMuted}
        value={noteDraft}
        onChangeText={setNoteDraft}
        multiline
        style={[
          styles.noteInput,
          theme.typography.body,
          {
            color: theme.colors.text,
            backgroundColor: theme.colors.surfaceAlt,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
          },
        ]}
      />
      {noteChanged ? (
        <Button title="Save note" icon="check" onPress={handleSaveNote} />
      ) : null}

      {favourite.photoUri ? (
        <View style={styles.photoBlock}>
          <Image
            source={{ uri: favourite.photoUri }}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
          <View style={styles.photoActions}>
            <Button
              title="Replace"
              variant="secondary"
              icon="image"
              onPress={pickFromGallery}
              style={styles.flexBtn}
            />
            <Button
              title="Remove"
              variant="danger"
              icon="trash-2"
              onPress={handleRemovePhoto}
              style={styles.flexBtn}
            />
          </View>
        </View>
      ) : (
        <View style={styles.photoActions}>
          <Button
            title="Camera"
            variant="secondary"
            icon="camera"
            onPress={takePhoto}
            style={styles.flexBtn}
          />
          <Button
            title="Gallery"
            variant="secondary"
            icon="image"
            onPress={pickFromGallery}
            style={styles.flexBtn}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noteInput: {
    minHeight: 80,
    borderWidth: 1,
    padding: 12,
    textAlignVertical: 'top',
  },
  photoBlock: {
    gap: 10,
  },
  photo: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 12,
  },
  flexBtn: {
    flex: 1,
  },
});
