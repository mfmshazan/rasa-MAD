import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeContext';

interface ScreenProps {
  children: React.ReactNode;
  edges?: readonly Edge[];
  padded?: boolean;
  style?: ViewStyle;
}

/** Themed, safe-area-aware page container used by every screen. */
export const Screen = ({
  children,
  edges = ['top', 'bottom'],
  padded = true,
  style,
}: ScreenProps) => {
  const { theme } = useTheme();
  return (
    <SafeAreaView
      edges={edges}
      style={[styles.flex, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.flex, padded && { padding: theme.spacing.lg }, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
