import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { HomeStack } from './HomeStack';
import { FavouritesStack } from './FavouritesStack';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

type FeatherName = React.ComponentProps<typeof Feather>['name'];

const TAB_ICONS: Record<keyof AppTabParamList, FeatherName> = {
  HomeTab: 'home',
  Favourites: 'heart',
  Settings: 'user',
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
      <Feather name={TAB_ICONS[routeName]} size={22} color={color} />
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
      <Tab.Screen name="Favourites" component={FavouritesStack} options={{ title: 'Favourites' }} />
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
