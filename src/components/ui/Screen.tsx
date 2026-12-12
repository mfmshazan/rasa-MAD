import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeContext';

interface ScreenProps {
  children: React.ReactNode;
  edges?: readonly Edge[];
  padded?: boolean;
  /** Use the alt (peach) background instead of the default. */
  alt?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Themed, safe-area-aware page container. */
export const Screen = ({
  children,
  edges = ['top', 'bottom'],
  padded = true,
  alt = false,
  style,
}: ScreenProps) => {
  const { theme } = useTheme();
  const backgroundColor = alt ? theme.colors.surface : theme.colors.background;
  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor }]}>
      <View style={[styles.flex, padded && { padding: theme.spacing.xl }, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
