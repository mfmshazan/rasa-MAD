import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { HomeStack } from './HomeStack';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof AppTabParamList, IoniconName> = {
  HomeTab: 'home',
  Favourites: 'heart',
  Settings: 'person',
};

/** Icon with a pill indicator behind it when the tab is active. */
const TabIcon = ({
  routeName,
  focused,
  color,
}: {
  routeName: keyof AppTabParamList;
  focused: boolean;
  color: string;
}) => {
  const { theme } = useTheme();
  const base = TAB_ICONS[routeName];
  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: focused ? theme.colors.surfaceAlt : 'transparent',
          borderRadius: theme.radii.pill,
        },
      ]}
    >
      <Ionicons
        name={focused ? base : (`${base}-outline` as IoniconName)}
        size={22}
        color={color}
      />
    </View>
  );
};

export const AppTabs = () => {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          elevation: 0,
          shadowOpacity: 0,
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
        },
        tabBarLabelStyle: { fontFamily: theme.fonts.medium, fontSize: 12 },
        tabBarIcon: ({ focused, color }) => (
          <TabIcon routeName={route.name} focused={focused} color={color} />
        ),
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="Favourites" component={FavouritesScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
