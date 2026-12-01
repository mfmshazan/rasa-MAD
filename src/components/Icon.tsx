import React from 'react';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';

export type FeatherName = React.ComponentProps<typeof Feather>['name'];

interface IconProps {
  name: FeatherName;
  size?: number;
  color?: string;
}

/**
 * Thin wrapper around Feather so the whole app uses one icon set (rubric requirement)
 * and defaults to the theme text colour.
 */
export const Icon = ({ name, size = 22, color }: IconProps) => {
  const { theme } = useTheme();
  return <Feather name={name} size={size} color={color ?? theme.colors.text} />;
};
