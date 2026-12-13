import React, { useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import ReanimatedSwipeable, { SwipeDirection } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Screen } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { FavouritesStackScreenProps } from '@/navigation/types';
import {
  addFavourite,
  removeFavourite,
  setNote,
  setPhoto,
  type FavouriteMeal,
} from '@/features/favourites/favouritesSlice';
import { supabase } from '@/lib/supabase';
import { deletePhoto } from '../imageStorage';
import { removeCloudPhoto } from '../photoStorage';
import { selectFavouritesList } from '../selectors';

// ─── Swipeable row ────────────────────────────────────────────────────────────

interface FavRowProps {
  item: FavouriteMeal;
  onPress: () => void;
  onDelete: (item: FavouriteMeal) => void;
}

const FavRow = ({ item, onPress, onDelete }: FavRowProps) => {
  const { theme } = useTheme();

  const rowBody = (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: theme.colors.background,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Image
        source={{ uri: item.thumbnail }}
        style={[styles.thumb, { borderRadius: 16 }]}
        contentFit="cover"
        transition={150}
      />

      <View style={styles.rowBody}>
        <Text
          numberOfLines={2}
          style={[
            styles.rowName,
            { fontFamily: theme.fonts.semibold, color: theme.colors.text },
          ]}
        >
          {item.name}
        </Text>

        <View style={styles.badgesRow}>
          {item.note ? (
            <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt }]}>
              <Text style={styles.badgeEmoji}>📝</Text>
              <Text style={[styles.badgeText, { fontFamily: theme.fonts.medium, color: theme.colors.primary }]}>
                Note
              </Text>
            </View>
          ) : null}
          {item.photoUri ? (
            <View style={[styles.badge, { backgroundColor: theme.colors.surfaceAlt }]}>
              <Text style={styles.badgeEmoji}>📷</Text>
              <Text style={[styles.badgeText, { fontFamily: theme.fonts.medium, color: theme.colors.primary }]}>
                Photo
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* On web show a trash button; on native show chevron (swipe hint) */}
      {Platform.OS === 'web' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove from favourites"
          onPress={() => onDelete(item)}
          hitSlop={8}
          style={[styles.webDeleteBtn, { backgroundColor: theme.colors.danger + '1A' }]}
        >
          <Feather name="trash-2" size={18} color={theme.colors.danger} />
        </Pressable>
      ) : (
        <Feather name="chevron-right" size={18} color={theme.colors.textMuted} />
      )}
    </Pressable>
  );

  // On web, ReanimatedSwipeable crashes (Reanimated Babel plugin doesn't process
  // react-native-gesture-handler on the web bundle). Use plain row + delete button.
  if (Platform.OS === 'web') {
    return rowBody;
  }

  return (
    <ReanimatedSwipeable
      renderRightActions={() => (
        <View style={[styles.deleteAction, { backgroundColor: theme.colors.danger }]}>
          <Feather name="trash-2" size={22} color="#FFFFFF" />
          <Text style={[styles.deleteLabel, { fontFamily: theme.fonts.medium }]}>Remove</Text>
        </View>
      )}
      onSwipeableOpen={(direction) => {
        if (direction === SwipeDirection.RIGHT) onDelete(item);
      }}
      rightThreshold={80}
      overshootRight={false}
    >
      {rowBody}
    </ReanimatedSwipeable>
  );
};

// ─── Undo snackbar ────────────────────────────────────────────────────────────

const Snackbar = ({
  visible,
  name,
  onUndo,
}: {
  visible: boolean;
  name: string;
  onUndo: () => void;
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  if (!visible) return null;
  return (
    <View
      style={[
        styles.snackbar,
        {
          backgroundColor: theme.scheme === 'dark' ? '#2A2E35' : '#1A1A1A',
          bottom: insets.bottom + 80,
        },
      ]}
    >
      <Text
        style={[
          styles.snackbarText,
          { fontFamily: theme.fonts.regular, color: '#FFFFFF' },
        ]}
        numberOfLines={1}
      >
        {`Removed “${name}”`}
      </Text>
      <Pressable
        onPress={onUndo}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Undo remove"
      >
        <Text
          style={[
            styles.snackbarUndo,
            { fontFamily: theme.fonts.semibold, color: theme.colors.primary },
          ]}
        >
          Undo
        </Text>
      </Pressable>
    </View>
  );
};

// ─── Main screen ──────────────────────────────────────────────────────────────

export const FavouritesScreen = ({ navigation }: FavouritesStackScreenProps<'FavouritesList'>) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const favourites = useAppSelector(selectFavouritesList);
  const insets = useSafeAreaInsets();

  const [undoItem, setUndoItem] = useState<FavouriteMeal | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openDetails = (mealId: string) => {
    // Push Details within the Favourites tab's own stack so Back returns here.
    navigation.navigate('Details', { mealId });
  };

  // Permanently remove a favourite: the DB row plus its attached photo (local file +
  // cloud object). Only runs once the Undo window has passed, so nothing is lost on undo.
  const commitDelete = async (item: FavouriteMeal) => {
    await supabase.from('favourites').delete().eq('meal_id', item.id);
    deletePhoto(item.photoUri);
    if (item.photoPath) {
      await removeCloudPhoto(item.photoPath);
    }
  };

  const handleDelete = (item: FavouriteMeal) => {
    // Cancel any in-progress pending delete first
    if (undoTimerRef.current) {
      clearTimeout(undoTimerRef.current);
      // The previous pending item's delete was cancelled — commit it now
      if (undoItem) {
        commitDelete(undoItem);
      }
    }

    // Remove from local store immediately (UI updates instantly)
    dispatch(removeFavourite(item.id));
    setUndoItem(item);

    // Delay the cloud delete so Undo can intercept it
    undoTimerRef.current = setTimeout(() => {
      commitDelete(item);
      setUndoItem(null);
    }, 4000);
  };

  const handleUndo = () => {
    if (!undoItem) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);

    // Restore local state fully (Supabase cloud delete was never sent)
    dispatch(addFavourite({ id: undoItem.id, name: undoItem.name, thumbnail: undoItem.thumbnail }));
    if (undoItem.note) dispatch(setNote({ id: undoItem.id, note: undoItem.note }));
    if (undoItem.photoUri) {
      dispatch(setPhoto({ id: undoItem.id, photoUri: undoItem.photoUri, photoPath: undoItem.photoPath }));
    }

    setUndoItem(null);
  };

  // ── Empty state ───────────────────────────────────────────────────────────
  if (favourites.length === 0 && !undoItem) {
    return (
      <Screen edges={['top']} padded={false}>
        <View style={[styles.emptyContainer, { paddingTop: insets.top + 16 }]}>
          {/* Header */}
          <View style={[styles.headerRow, { paddingHorizontal: 20 }]}>
            <Text
              style={[
                styles.headerTitle,
                { fontFamily: theme.fonts.bold, color: theme.colors.text },
              ]}
            >
              Saved recipes
            </Text>
          </View>

          {/* Empty illustration */}
          <View style={styles.emptyInner}>
            <View
              style={[
                styles.emptyIconCircle,
                { backgroundColor: theme.colors.surfaceAlt },
              ]}
            >
              <Feather name="heart" size={48} color={theme.colors.primary} />
            </View>
            <Text
              style={[
                styles.emptyTitle,
                { fontFamily: theme.fonts.bold, color: theme.colors.text },
              ]}
            >
              No saved recipes yet
            </Text>
            <Text
              style={[
                styles.emptySub,
                { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
              ]}
            >
              Tap the heart on any recipe to save it here for later.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('HomeTab', { screen: 'Home' })}
              style={({ pressed }) => [
                styles.browseBtn,
                {
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radii.pill,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather name="search" size={16} color="#FFFFFF" />
              <Text
                style={[
                  styles.browseBtnText,
                  { fontFamily: theme.fonts.semibold },
                ]}
              >
                Browse recipes
              </Text>
            </Pressable>
          </View>
        </View>
      </Screen>
    );
  }

  // ── List ──────────────────────────────────────────────────────────────────
  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View
        style={[
          styles.headerRow,
          {
            paddingTop: insets.top + 16,
            paddingHorizontal: 20,
            paddingBottom: 12,
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <Text
          style={[
            styles.headerTitle,
            { fontFamily: theme.fonts.bold, color: theme.colors.text },
          ]}
        >
          Saved recipes
        </Text>

        {/* Count badge */}
        {favourites.length > 0 ? (
          <View
            style={[
              styles.countBadge,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radii.pill,
              },
            ]}
          >
            <Text
              style={[
                styles.countText,
                { fontFamily: theme.fonts.semibold, color: theme.colors.primary },
              ]}
            >
              {favourites.length}
            </Text>
          </View>
        ) : null}
      </View>

      <FlashList
        data={favourites}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <FavRow
            item={item}
            onPress={() => openDetails(item.id)}
            onDelete={handleDelete}
          />
        )}
        ItemSeparatorComponent={() => (
          <View
            style={[
              styles.separator,
              { backgroundColor: theme.colors.border },
            ]}
          />
        )}
      />

      {/* Undo snackbar */}
      <Snackbar
        visible={undoItem !== null}
        name={undoItem?.name ?? ''}
        onUndo={handleUndo}
      />
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex: { flex: 1 },

  // Header
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: { fontSize: 26, lineHeight: 32 },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    minWidth: 30,
    alignItems: 'center',
  },
  countText: { fontSize: 14 },

  // List
  listContent: { paddingBottom: 100 },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 128 },

  // Row
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  thumb: { width: 88, height: 88 },
  rowBody: { flex: 1, gap: 6 },
  rowName: { fontSize: 15, lineHeight: 20 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeEmoji: { fontSize: 12 },
  badgeText: { fontSize: 12 },

  // Web-only delete button (replaces swipe on web)
  webDeleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Delete action
  deleteAction: {
    width: 88,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  deleteLabel: { fontSize: 12, color: '#FFFFFF' },

  // Snackbar
  snackbar: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  snackbarText: { fontSize: 14, flex: 1 },
  snackbarUndo: { fontSize: 14 },

  // Empty state
  emptyContainer: { flex: 1 },
  emptyInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 36,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 20, textAlign: 'center' },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  browseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 4,
  },
  browseBtnText: { fontSize: 15, color: '#FFFFFF' },
});
