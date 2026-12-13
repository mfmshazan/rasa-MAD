import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { EmptyView, ErrorView, LoadingView, Screen } from '@/components';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { HomeStackScreenProps } from '@/navigation/types';
import {
  toggleFavourite,
  saveNote,
  savePhoto,
  removePhoto as removePhotoThunk,
} from '@/features/favourites/favouritesThunks';
import { selectFavouriteById, selectIsFavourite } from '@/features/favourites/selectors';
import { persistPhoto } from '@/features/favourites/imageStorage';
import { clearPendingNotePhoto, setPendingNotePhoto } from '@/features/favourites/pendingPhoto';
import { useGetMealByIdQuery } from '../mealsApi';
import type { MealDetail } from '../types';

// ─── layout constants ───────────────────────────────────────────────────────
const { height: SCREEN_H } = Dimensions.get('window');
const HERO_H = Math.round(SCREEN_H * 0.45);
// Image is taller than the container so parallax translate never exposes the bg.
const IMG_OVERSHOOT = 72;
const SHEET_OVERLAP = 28;

type Tab = 'ingredients' | 'instructions' | 'notes';

// ─── small helpers ───────────────────────────────────────────────────────────

/** Blurred circular button that sits over the hero image. */
const HeroButton = ({
  icon,
  onPress,
  children,
}: {
  icon?: React.ComponentProps<typeof Feather>['name'];
  onPress: () => void;
  children?: React.ReactNode;
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    style={({ pressed }) => [styles.heroBtn, { opacity: pressed ? 0.75 : 1 }]}
  >
    <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
    {icon ? <Feather name={icon} size={20} color="#FFFFFF" /> : children}
  </Pressable>
);

/** Pill segmented control. */
const SegmentedControl = ({
  value,
  onChange,
  options,
}: {
  value: Tab;
  onChange: (t: Tab) => void;
  options: { key: Tab; label: string }[];
}) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.segOuter,
        { backgroundColor: theme.colors.surface, borderRadius: theme.radii.pill },
      ]}
    >
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.key)}
            style={[
              styles.segItem,
              {
                backgroundColor: active ? theme.colors.background : 'transparent',
                borderRadius: theme.radii.pill,
              },
            ]}
          >
            <Text
              style={[
                styles.segLabel,
                {
                  fontFamily: active ? theme.fonts.semibold : theme.fonts.regular,
                  color: active ? theme.colors.text : theme.colors.textMuted,
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

/** One ingredient row with a check-off. */
const IngredientRow = ({
  name,
  measure,
  checked,
  onToggle,
}: {
  name: string;
  measure: string;
  checked: boolean;
  onToggle: () => void;
}) => {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={styles.ingredientRow}
    >
      {/* Circle check */}
      <View
        style={[
          styles.checkCircle,
          {
            backgroundColor: checked ? theme.colors.primary : 'transparent',
            borderColor: checked ? theme.colors.primary : theme.colors.border,
          },
        ]}
      >
        {checked ? <Feather name="check" size={10} color="#FFFFFF" /> : null}
      </View>

      {/* Name */}
      <Text
        style={[
          styles.ingredientName,
          {
            fontFamily: theme.fonts.regular,
            color: checked ? theme.colors.textMuted : theme.colors.text,
            textDecorationLine: checked ? 'line-through' : 'none',
            flex: 1,
          },
        ]}
      >
        {name}
      </Text>

      {/* Measure */}
      {measure ? (
        <Text
          style={[
            styles.ingredientMeasure,
            { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
          ]}
        >
          {measure}
        </Text>
      ) : null}
    </Pressable>
  );
};

/** Numbered instructions list. */
const InstructionsTab = ({ instructions }: { instructions: string }) => {
  const { theme } = useTheme();
  const steps = useMemo(
    () =>
      instructions
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    [instructions],
  );
  return (
    <View style={styles.tabContent}>
      {steps.map((step, i) => (
        <View key={i} style={styles.stepRow}>
          <View style={[styles.stepNumber, { backgroundColor: theme.colors.primary }]}>
            <Text style={[styles.stepNumText, { fontFamily: theme.fonts.bold }]}>
              {i + 1}
            </Text>
          </View>
          <Text
            style={[
              styles.stepText,
              { fontFamily: theme.fonts.regular, color: theme.colors.text },
            ]}
          >
            {step}
          </Text>
        </View>
      ))}
    </View>
  );
};

/** Notes + photo editor (inline, so it can sit inside the segmented tab). */
const NotesTab = ({
  mealId,
  isFavourite,
  onSave,
}: {
  mealId: string;
  isFavourite: boolean;
  onSave: () => void;
}) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const favourite = useAppSelector(selectFavouriteById(mealId));
  const storedNote = favourite?.note ?? '';
  const [noteDraft, setNoteDraft] = useState(storedNote);

  // If the stored note changes while this tab stays open (e.g. a cloud sync completes)
  // and the user hasn't typed unsaved edits, pull the latest value into the field.
  const seededNote = useRef(storedNote);
  useEffect(() => {
    if (storedNote !== seededNote.current && noteDraft === seededNote.current) {
      setNoteDraft(storedNote);
    }
    seededNote.current = storedNote;
  }, [storedNote, noteDraft]);

  if (!isFavourite) {
    return (
      <View style={styles.savePrompt}>
        <Feather name="bookmark" size={40} color={theme.colors.textMuted} />
        <Text
          style={[
            styles.savePromptTitle,
            { fontFamily: theme.fonts.semibold, color: theme.colors.text },
          ]}
        >
          Save to add notes & photos
        </Text>
        <Text
          style={[
            styles.savePromptSub,
            { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
          ]}
        >
          {'Tap "Save Recipe" to attach personal notes and photos to this dish.'}
        </Text>
        <Pressable
          onPress={onSave}
          style={[styles.saveBtn, { backgroundColor: theme.colors.primary, borderRadius: theme.radii.pill }]}
        >
          <Text style={[styles.saveBtnText, { fontFamily: theme.fonts.semibold }]}>
            Save Recipe
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!favourite) return null;

  const noteChanged = noteDraft.trim() !== (favourite.note ?? '');

  const handleSaveNote = () => {
    dispatch(saveNote(mealId, noteDraft.trim()));
  };

  const permissionDeniedAlert = (kind: 'Camera' | 'Photo library') => {
    Alert.alert(
      `${kind} access needed`,
      `Rasa needs ${kind.toLowerCase()} permission to attach a photo. Enable it in Settings.`,
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
    );
  };

  const applyPickedPhoto = async (result: ImagePicker.ImagePickerResult) => {
    // Pick completed in this session, so the recovery marker is no longer needed.
    clearPendingNotePhoto();
    if (result.canceled || !result.assets?.[0]) return;
    try {
      const storedUri = await persistPhoto(result.assets[0].uri, mealId);
      dispatch(savePhoto(mealId, storedUri));
    } catch {
      Alert.alert('Could not save photo', 'Something went wrong saving the image.');
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { permissionDeniedAlert('Camera'); return; }
    // Remember the target in case Android destroys the app while the camera is open.
    await setPendingNotePhoto(mealId);
    await applyPickedPhoto(await ImagePicker.launchCameraAsync({ quality: 0.6 }));
  };

  const pickGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { permissionDeniedAlert('Photo library'); return; }
    await setPendingNotePhoto(mealId);
    await applyPickedPhoto(
      await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 }),
    );
  };

  return (
    <View style={[styles.tabContent, { gap: 16 }]}>
      {/* Note input */}
      <TextInput
        value={noteDraft}
        onChangeText={setNoteDraft}
        placeholder="Add a personal note (e.g. 'extra chilli next time')…"
        placeholderTextColor={theme.colors.textMuted}
        multiline
        style={[
          styles.noteInput,
          {
            fontFamily: theme.fonts.regular,
            color: theme.colors.text,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      />
      {noteChanged ? (
        <Pressable
          onPress={handleSaveNote}
          style={[
            styles.noteBtn,
            { backgroundColor: theme.colors.accent, borderRadius: theme.radii.pill },
          ]}
        >
          <Feather name="check" size={16} color="#FFFFFF" />
          <Text style={[styles.noteBtnText, { fontFamily: theme.fonts.semibold }]}>
            Save note
          </Text>
        </Pressable>
      ) : null}

      {/* Photo */}
      {favourite.photoUri ? (
        <View style={{ gap: 10 }}>
          <Image
            source={{ uri: favourite.photoUri }}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
          <View style={styles.photoActions}>
            <Pressable
              onPress={pickGallery}
              style={[styles.photoBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            >
              <Feather name="image" size={16} color={theme.colors.text} />
              <Text style={[styles.photoBtnText, { fontFamily: theme.fonts.medium, color: theme.colors.text }]}>
                Replace
              </Text>
            </Pressable>
            <Pressable
              onPress={() => dispatch(removePhotoThunk(mealId))}
              style={[styles.photoBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            >
              <Feather name="trash-2" size={16} color={theme.colors.danger} />
              <Text style={[styles.photoBtnText, { fontFamily: theme.fonts.medium, color: theme.colors.danger }]}>
                Remove
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        // Dashed "Add photo" tile
        <View style={styles.addPhotoRow}>
          <Pressable
            onPress={takePhoto}
            style={[styles.addPhotoTile, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
          >
            <Feather name="camera" size={24} color={theme.colors.textMuted} />
            <Text style={[styles.addPhotoLabel, { fontFamily: theme.fonts.medium, color: theme.colors.textMuted }]}>
              Camera
            </Text>
          </Pressable>
          <Pressable
            onPress={pickGallery}
            style={[styles.addPhotoTile, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
          >
            <Feather name="image" size={24} color={theme.colors.textMuted} />
            <Text style={[styles.addPhotoLabel, { fontFamily: theme.fonts.medium, color: theme.colors.textMuted }]}>
              Gallery
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

// ─── main screen ─────────────────────────────────────────────────────────────

export const DetailsScreen = ({ route, navigation }: HomeStackScreenProps<'Details'>) => {
  const { mealId } = route.params;
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const isFavourite = useAppSelector(selectIsFavourite(mealId));

  const { data: meal, isLoading, isError, refetch } = useGetMealByIdQuery(mealId);

  // ── Reanimated ──────────────────────────────────────────────────────────
  const scrollY = useSharedValue(0);
  const heartScale = useSharedValue(1);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  // Parallax: hero image moves up at 50% of scroll speed.
  const heroStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [0, HERO_H],
          [0, HERO_H * 0.5],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }), [scrollY]);

  const heartAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }), [heartScale]);

  // ── local state ─────────────────────────────────────────────────────────
  const [tab, setTab] = useState<Tab>('ingredients');
  const [checkedSet, setCheckedSet] = useState<Set<number>>(new Set());

  const toggleCheck = (i: number) => {
    setCheckedSet((prev) => {
      const next = new Set(prev);
      if (next.has(i)) { next.delete(i); } else { next.add(i); }
      return next;
    });
  };

  // ── actions ─────────────────────────────────────────────────────────────
  const onToggleFavourite = () => {
    if (!meal) return;
    // eslint-disable-next-line react-hooks/immutability
    heartScale.value = withSequence(
      withSpring(1.3, { damping: 10, stiffness: 300 }),
      withSpring(1, { damping: 15, stiffness: 300 }),
    );
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dispatch(toggleFavourite({ id: meal.id, name: meal.name, thumbnail: meal.thumbnail }));
  };

  // ── loading / error states ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <Screen padded={false}>
        <LoadingView skeleton="details" />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen>
        <ErrorView subtitle="We couldn't load this recipe." onRetry={() => refetch()} />
      </Screen>
    );
  }
  if (!meal) {
    return (
      <Screen>
        <EmptyView title="Recipe not found" icon="help-circle" />
      </Screen>
    );
  }

  const TAB_OPTIONS: { key: Tab; label: string }[] = [
    { key: 'ingredients', label: 'Ingredients' },
    { key: 'instructions', label: 'Instructions' },
    { key: 'notes', label: 'My Notes' },
  ];

  // ── render ───────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <StatusBar style="light" />

      {/* ── Parallax hero (behind the scroll) ─────────────────────────── */}
      <Animated.View
        style={[
          styles.heroWrapper,
          heroStyle,
        ]}
      >
        <Image
          source={{ uri: meal.thumbnail }}
          style={[styles.heroImage]}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={0}
        />
        {/* Bottom gradient — fades into the content sheet bg colour */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.5)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      </Animated.View>

      {/* ── Floating buttons (above scroll, inset-aware) ───────────────── */}
      <View
        style={[styles.floatingRow, { paddingTop: insets.top + 8 }]}
        pointerEvents="box-none"
      >
        <HeroButton icon="arrow-left" onPress={() => navigation.goBack()} />
        <HeroButton onPress={onToggleFavourite}>
          <Animated.View style={heartAnimStyle}>
            <Feather
              name="heart"
              size={20}
              color={isFavourite ? '#FF6A6A' : '#FFFFFF'}
            />
          </Animated.View>
        </HeroButton>
      </View>

      {/* ── Scroll container ──────────────────────────────────────────── */}
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* Spacer — creates room for the hero behind the scroll */}
        <View style={{ height: HERO_H - SHEET_OVERLAP }} />

        {/* ── Content sheet ─────────────────────────────────────────── */}
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.background,
              minHeight: SCREEN_H - HERO_H + SHEET_OVERLAP,
            },
          ]}
        >
          {/* Name */}
          <Text
            style={[
              styles.mealName,
              { fontFamily: theme.fonts.bold, color: theme.colors.text },
            ]}
            numberOfLines={3}
          >
            {meal.name}
          </Text>

          {/* Meta chips row */}
          <View style={styles.chipsRow}>
            <MetaChip label={meal.category} icon="tag" meal={meal} />
            <MetaChip label={meal.area} icon="map-pin" meal={meal} />
            {meal.youtubeUrl ? (
              <Pressable
                onPress={() => Linking.openURL(meal.youtubeUrl!)}
                style={[styles.chip, { backgroundColor: '#FF0000' }]}
              >
                <Feather name="play" size={11} color="#FFFFFF" />
                <Text style={[styles.chipText, { fontFamily: theme.fonts.semibold, color: '#FFFFFF' }]}>
                  YouTube
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Segmented control */}
          <SegmentedControl value={tab} onChange={setTab} options={TAB_OPTIONS} />

          {/* Tab content */}
          {tab === 'ingredients' && (
            <View style={styles.tabContent}>
              {meal.ingredients.map((ing, i) => (
                <IngredientRow
                  key={`${ing.name}-${i}`}
                  name={ing.name}
                  measure={ing.measure}
                  checked={checkedSet.has(i)}
                  onToggle={() => toggleCheck(i)}
                />
              ))}
            </View>
          )}

          {tab === 'instructions' && (
            <InstructionsTab instructions={meal.instructions} />
          )}

          {tab === 'notes' && (
            <NotesTab
              mealId={mealId}
              isFavourite={isFavourite}
              onSave={onToggleFavourite}
            />
          )}
        </View>
      </Animated.ScrollView>
    </View>
  );
};

// ─── MetaChip helper (defined after main component for readability) ───────────
const MetaChip = ({
  label,
  icon,
}: {
  label: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  meal: MealDetail;
}) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.chip, { backgroundColor: theme.colors.surface }]}>
      <Feather name={icon} size={11} color={theme.colors.textMuted} />
      <Text style={[styles.chipText, { fontFamily: theme.fonts.medium, color: theme.colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
};

// ─── styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },

  // Hero
  heroWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HERO_H + IMG_OVERSHOOT,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
  },

  // Floating buttons
  floatingRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  heroBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Sheet
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 28,
    paddingHorizontal: 24,
    gap: 20,
  },
  mealName: { fontSize: 26, lineHeight: 32 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  chipText: { fontSize: 12 },

  // Segmented control
  segOuter: {
    flexDirection: 'row',
    padding: 4,
    gap: 2,
  },
  segItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
  },
  segLabel: { fontSize: 13 },

  // Tab content
  tabContent: { gap: 0 },

  // Ingredient rows
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ingredientName: { fontSize: 15, lineHeight: 20 },
  ingredientMeasure: { fontSize: 14 },

  // Instruction steps
  stepRow: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    flexShrink: 0,
  },
  stepNumText: { fontSize: 12, color: '#FFFFFF' },
  stepText: { flex: 1, fontSize: 15, lineHeight: 24 },

  // Notes tab
  savePrompt: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 24,
    paddingHorizontal: 8,
  },
  savePromptTitle: { fontSize: 17, textAlign: 'center' },
  savePromptSub: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  saveBtn: {
    paddingHorizontal: 28,
    paddingVertical: 13,
    marginTop: 4,
  },
  saveBtnText: { fontSize: 15, color: '#FFFFFF' },
  noteInput: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    fontSize: 15,
    lineHeight: 22,
    textAlignVertical: 'top',
  },
  noteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    paddingHorizontal: 24,
    alignSelf: 'flex-start',
  },
  noteBtnText: { fontSize: 14, color: '#FFFFFF' },
  photo: { width: '100%', height: 220, borderRadius: 16 },
  photoActions: { flexDirection: 'row', gap: 10 },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoBtnText: { fontSize: 14 },
  addPhotoRow: { flexDirection: 'row', gap: 12 },
  addPhotoTile: {
    flex: 1,
    aspectRatio: 1.4,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addPhotoLabel: { fontSize: 13 },
});
