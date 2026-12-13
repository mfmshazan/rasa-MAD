import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { ThemeMode } from '@/theme/ThemeContext';
import { authService } from '@/features/auth/authService';
import { updateUser } from '@/features/auth/authSlice';
import { showComingSoon } from '@/utils/comingSoon';

const APP_VERSION = '1.0.0';

// ─── Segmented pill control (System | Light | Dark) ──────────────────────────

type ThemeOption = { key: ThemeMode; label: string };
const THEME_OPTIONS: ThemeOption[] = [
  { key: 'system', label: 'System' },
  { key: 'light', label: 'Light' },
  { key: 'dark', label: 'Dark' },
];

const ThemePicker = () => {
  const { mode, setMode, theme } = useTheme();
  return (
    <View
      style={[
        styles.segOuter,
        { backgroundColor: theme.colors.border, borderRadius: theme.radii.pill },
      ]}
    >
      {THEME_OPTIONS.map((opt) => {
        const active = opt.key === mode;
        return (
          <Pressable
            key={opt.key}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => setMode(opt.key)}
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

// ─── Settings group ───────────────────────────────────────────────────────────

const SettingsGroup = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.group}>
      <Text
        style={[
          styles.groupTitle,
          { fontFamily: theme.fonts.semibold, color: theme.colors.textMuted },
        ]}
      >
        {title.toUpperCase()}
      </Text>
      <View
        style={[
          styles.groupCard,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: 20,
            borderWidth: theme.scheme === 'dark' ? StyleSheet.hairlineWidth : 0,
            borderColor: theme.colors.border,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
};

// ─── Single row inside a group ────────────────────────────────────────────────

const SettingRow = ({
  icon,
  label,
  value,
  onPress,
  showChevron = true,
  danger = false,
  children,
  last = false,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  danger?: boolean;
  children?: React.ReactNode;
  last?: boolean;
}) => {
  const { theme } = useTheme();
  const textColor = danger ? theme.colors.danger : theme.colors.text;

  const inner = (
    <View
      style={[
        styles.settingRowInner,
        !last && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.settingLeft}>
        <View
          style={[
            styles.settingIconWrap,
            { backgroundColor: danger ? 'rgba(239,68,68,0.12)' : theme.colors.surfaceAlt },
          ]}
        >
          <Feather name={icon} size={16} color={danger ? theme.colors.danger : theme.colors.text} />
        </View>
        <Text
          style={[
            styles.settingLabel,
            { fontFamily: theme.fonts.regular, color: textColor },
          ]}
        >
          {label}
        </Text>
      </View>

      <View style={styles.settingRight}>
        {children ? (
          children
        ) : value ? (
          <Text
            style={[
              styles.settingValue,
              { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
            ]}
          >
            {value}
          </Text>
        ) : null}
        {showChevron && onPress && !children ? (
          <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
        ) : null}
      </View>
    </View>
  );

  if (!onPress) return inner;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      {inner}
    </Pressable>
  );
};

// ─── Appearance row (contains the segmented picker below the label) ───────────

const AppearanceRow = () => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.settingRowInner,
        styles.appearanceRow,
        {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.settingLeft}>
        <View
          style={[
            styles.settingIconWrap,
            { backgroundColor: theme.colors.surfaceAlt },
          ]}
        >
          <Feather name="sun" size={16} color={theme.colors.text} />
        </View>
        <Text
          style={[
            styles.settingLabel,
            { fontFamily: theme.fonts.regular, color: theme.colors.text },
          ]}
        >
          Appearance
        </Text>
      </View>
      <ThemePicker />
    </View>
  );
};

// ─── Main screen ──────────────────────────────────────────────────────────────

export const SettingsScreen = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [savingName, setSavingName] = useState(false);

  const handleEditName = () => {
    setNameDraft(user?.firstName ?? '');
    setEditingName(true);
  };

  const handleSaveName = async () => {
    const trimmed = nameDraft.trim();
    if (!trimmed) return;
    setSavingName(true);
    const { error } = await authService.updateFirstName(trimmed);
    setSavingName(false);
    if (error) {
      Alert.alert('Could not save', error.message);
    } else {
      dispatch(updateUser({ firstName: trimmed }));
      setEditingName(false);
    }
  };

  const handleCancelEdit = () => setEditingName(false);

  const handleLogout = () => {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out of Rasa?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: () => authService.signOut(),
        },
      ],
    );
  };

  const initials = user?.firstName?.charAt(0).toUpperCase() ?? '?';

  return (
    <ScrollView
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Page title */}
      <Text
        style={[
          styles.pageTitle,
          { fontFamily: theme.fonts.bold, color: theme.colors.text },
        ]}
      >
        Profile
      </Text>

      {/* ── Profile card ────────────────────────────────────────────── */}
      <View
        style={[
          styles.profileCard,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: 20,
            borderWidth: theme.scheme === 'dark' ? StyleSheet.hairlineWidth : 0,
            borderColor: theme.colors.border,
          },
          theme.shadows.card,
        ]}
      >
        <View
          style={[
            styles.avatar,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              { fontFamily: theme.fonts.extrabold },
            ]}
          >
            {initials}
          </Text>
        </View>
        <View style={styles.profileText}>
          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
                style={[
                  styles.nameInput,
                  {
                    fontFamily: theme.fonts.bold,
                    color: theme.colors.text,
                    backgroundColor: theme.colors.surfaceAlt,
                    borderColor: theme.colors.primary,
                  },
                ]}
              />
              <View style={styles.nameEditActions}>
                <Pressable
                  onPress={handleSaveName}
                  disabled={savingName}
                  style={[styles.nameActionBtn, { backgroundColor: theme.colors.primary }]}
                >
                  <Feather name="check" size={14} color="#FFFFFF" />
                </Pressable>
                <Pressable
                  onPress={handleCancelEdit}
                  style={[styles.nameActionBtn, { backgroundColor: theme.colors.border }]}
                >
                  <Feather name="x" size={14} color={theme.colors.text} />
                </Pressable>
              </View>
            </View>
          ) : (
            <Text
              style={[
                styles.profileName,
                { fontFamily: theme.fonts.bold, color: theme.colors.text },
              ]}
            >
              {user?.firstName ?? 'Guest'}
            </Text>
          )}
          <Text
            style={[
              styles.profileEmail,
              { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
            ]}
          >
            {user?.email ?? '—'}
          </Text>
        </View>
      </View>

      {/* ── Appearance ──────────────────────────────────────────────── */}
      <SettingsGroup title="Appearance">
        <AppearanceRow />
        <SettingRow
          icon="bell"
          label="Notifications"
          onPress={() => showComingSoon('Notifications')}
          last
        />
      </SettingsGroup>

      {/* ── Account ─────────────────────────────────────────────────── */}
      <SettingsGroup title="Account">
        <SettingRow
          icon="user"
          label="Edit name"
          onPress={handleEditName}
        />
        <SettingRow
          icon="lock"
          label="Change password"
          onPress={() => showComingSoon('Change password')}
          last
        />
      </SettingsGroup>

      {/* ── About ───────────────────────────────────────────────────── */}
      <SettingsGroup title="About">
        <SettingRow
          icon="info"
          label="App version"
          value={APP_VERSION}
          onPress={undefined}
          showChevron={false}
        />
        <SettingRow
          icon="shield"
          label="Privacy policy"
          onPress={() => showComingSoon('Privacy policy')}
          last
        />
      </SettingsGroup>

      {/* ── Log out ─────────────────────────────────────────────────── */}
      <Pressable
        accessibilityRole="button"
        onPress={handleLogout}
        style={({ pressed }) => [
          styles.logoutBtn,
          {
            borderColor: theme.colors.danger,
            borderRadius: theme.radii.pill,
            opacity: pressed ? 0.75 : 1,
          },
        ]}
      >
        <Feather name="log-out" size={18} color={theme.colors.danger} />
        <Text
          style={[
            styles.logoutText,
            { fontFamily: theme.fonts.semibold, color: theme.colors.danger },
          ]}
        >
          Log out
        </Text>
      </Pressable>
    </ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },

  // Page title
  pageTitle: { fontSize: 26, lineHeight: 32, marginBottom: 4 },

  // Profile card
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { fontSize: 28, color: '#FFFFFF' },
  profileText: { flex: 1, gap: 4 },
  profileName: { fontSize: 20, lineHeight: 26 },
  profileEmail: { fontSize: 14 },

  // Inline name edit
  nameEditRow: { gap: 8 },
  nameInput: {
    fontSize: 18,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  nameEditActions: { flexDirection: 'row', gap: 8 },
  nameActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Settings group
  group: { gap: 8 },
  groupTitle: { fontSize: 12, letterSpacing: 0.6, paddingLeft: 4 },
  groupCard: { overflow: 'hidden' },

  // Setting row
  settingRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    minHeight: 52,
    gap: 10,
  },
  appearanceRow: {
    flexWrap: 'wrap',
    rowGap: 12,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: { fontSize: 15 },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  settingValue: { fontSize: 14 },

  // Segmented theme picker
  segOuter: {
    flexDirection: 'row',
    padding: 3,
  },
  segItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  segLabel: { fontSize: 13 },

  // Log out
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1.5,
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutText: { fontSize: 15 },
});
