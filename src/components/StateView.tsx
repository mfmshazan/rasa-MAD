import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useTheme } from '@/theme/ThemeContext';
import type { FeatherName } from './Icon';

// ─── Shared shimmer animation ─────────────────────────────────────────────────
// All ShimmerBlocks inside a ShimmerProvider share one Animated.Value so they
// pulse in sync (surface → border → surface, 900ms / 700ms per half-cycle).

const ShimmerCtx = createContext(new Animated.Value(0));

const ShimmerProvider = ({ children }: { children: React.ReactNode }) => {
  const anim = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: false }),
        Animated.timing(anim, { toValue: 0, duration: 700, useNativeDriver: false }),
      ]),
    ).start();
    return () => anim.stopAnimation();
  }, [anim]);
  return <ShimmerCtx.Provider value={anim}>{children}</ShimmerCtx.Provider>;
};

const ShimmerBlock = ({
  style,
  radius = 8,
}: {
  style?: object;
  radius?: number;
}) => {
  const anim = useContext(ShimmerCtx);
  const { theme } = useTheme();
  const backgroundColor = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.colors.surface, theme.colors.border],
  });
  return <Animated.View style={[{ backgroundColor, borderRadius: radius }, style]} />;
};

// ─── Skeleton layouts ─────────────────────────────────────────────────────────

const GridSkeleton = () => (
  <ShimmerProvider>
    <View style={sk.gridWrap}>
      {Array.from({ length: 6 }, (_, i) => (
        <View key={i} style={sk.gridCell}>
          <ShimmerBlock style={sk.gridImage} radius={20} />
          <View style={sk.gridBody}>
            <ShimmerBlock style={{ height: 14, width: '78%' }} />
            <ShimmerBlock style={{ height: 11, width: '52%' }} />
          </View>
        </View>
      ))}
    </View>
  </ShimmerProvider>
);

const ListSkeleton = () => (
  <ShimmerProvider>
    <View>
      {Array.from({ length: 5 }, (_, i) => (
        <View key={i} style={sk.listRow}>
          <ShimmerBlock style={sk.listThumb} radius={16} />
          <View style={sk.listBody}>
            <ShimmerBlock style={{ height: 15, width: '72%' }} />
            <ShimmerBlock style={{ height: 11, width: '44%' }} />
            <View style={sk.listBadges}>
              <ShimmerBlock style={{ height: 24, width: 62, borderRadius: 999 }} />
              <ShimmerBlock style={{ height: 24, width: 54, borderRadius: 999 }} />
            </View>
          </View>
        </View>
      ))}
    </View>
  </ShimmerProvider>
);

const DetailsSkeleton = () => (
  <ShimmerProvider>
    <View>
      {/* Hero */}
      <ShimmerBlock style={sk.detailsHero} radius={0} />
      {/* Content sheet */}
      <View style={sk.detailsSheet}>
        <ShimmerBlock style={{ height: 28, width: '68%' }} />
        {/* Chips */}
        <View style={sk.detailsChips}>
          <ShimmerBlock style={{ height: 28, width: 84, borderRadius: 999 }} />
          <ShimmerBlock style={{ height: 28, width: 72, borderRadius: 999 }} />
          <ShimmerBlock style={{ height: 28, width: 76, borderRadius: 999 }} />
        </View>
        {/* Segmented control bar */}
        <ShimmerBlock style={{ height: 46, borderRadius: 999 }} />
        {/* Ingredient rows */}
        {Array.from({ length: 7 }, (_, i) => (
          <View key={i} style={sk.detailsRow}>
            <ShimmerBlock style={{ width: 22, height: 22, borderRadius: 11 }} />
            <ShimmerBlock style={{ height: 14, flex: 1 }} />
            <ShimmerBlock style={{ height: 14, width: 56 }} />
          </View>
        ))}
      </View>
    </View>
  </ShimmerProvider>
);

// ─── LoadingView ──────────────────────────────────────────────────────────────

type SkeletonVariant = 'grid' | 'list' | 'details';

interface LoadingProps {
  /** When set, renders content-shaped shimmer blocks instead of a generic loader. */
  skeleton?: SkeletonVariant;
  /** Kept for API compat; not displayed in the new design. */
  message?: string;
}

export const LoadingView = ({ skeleton }: LoadingProps) => {
  if (skeleton === 'grid') return <GridSkeleton />;
  if (skeleton === 'list') return <ListSkeleton />;
  if (skeleton === 'details') return <DetailsSkeleton />;

  // Default: three centred shimmer lines (generic loading state)
  return (
    <ShimmerProvider>
      <View style={styles.defaultLoader}>
        <ShimmerBlock style={{ width: 64, height: 64, borderRadius: 32 }} />
        <ShimmerBlock style={{ height: 14, width: 140 }} />
        <ShimmerBlock style={{ height: 11, width: 190 }} />
      </View>
    </ShimmerProvider>
  );
};

// ─── Shared message view (error + empty) ─────────────────────────────────────

interface MessageViewProps {
  icon: FeatherName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  actionTitle?: string;
  onAction?: () => void;
}

const MessageView = ({
  icon,
  iconColor,
  title,
  subtitle,
  actionTitle,
  onAction,
}: MessageViewProps) => {
  const { theme } = useTheme();
  const resolvedIconColor = iconColor ?? theme.colors.primary;

  return (
    <View style={styles.messageWrap}>
      {/* Large icon circle */}
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.surfaceAlt },
        ]}
      >
        <Feather name={icon} size={36} color={resolvedIconColor} />
      </View>

      {/* Text */}
      <Text
        style={[
          styles.messageTitle,
          { fontFamily: theme.fonts.bold, color: theme.colors.text },
        ]}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[
            styles.messageSub,
            { fontFamily: theme.fonts.regular, color: theme.colors.textMuted },
          ]}
        >
          {subtitle}
        </Text>
      ) : null}

      {/* Action pill button */}
      {onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radii.pill,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather name={icon === 'alert-triangle' ? 'refresh-cw' : 'arrow-right'} size={16} color="#FFFFFF" />
          <Text
            style={[
              styles.actionBtnText,
              { fontFamily: theme.fonts.semibold },
            ]}
          >
            {actionTitle ?? 'Try again'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

// ─── ErrorView ────────────────────────────────────────────────────────────────

export const ErrorView = ({
  title = 'Something went wrong',
  subtitle = 'Please check your connection and try again.',
  onRetry,
}: {
  title?: string;
  subtitle?: string;
  onRetry?: () => void;
}) => (
  <MessageView
    icon="alert-triangle"
    title={title}
    subtitle={subtitle}
    actionTitle="Try again"
    onAction={onRetry}
  />
);

// ─── EmptyView ────────────────────────────────────────────────────────────────

export const EmptyView = ({
  title = 'Nothing here yet',
  subtitle,
  icon = 'inbox',
  actionTitle,
  onAction,
}: {
  title?: string;
  subtitle?: string;
  icon?: FeatherName;
  actionTitle?: string;
  onAction?: () => void;
}) => (
  <MessageView
    icon={icon}
    title={title}
    subtitle={subtitle}
    actionTitle={actionTitle}
    onAction={onAction}
  />
);

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  defaultLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 24,
  },
  messageWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    padding: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  messageTitle: {
    fontSize: 20,
    textAlign: 'center',
    lineHeight: 26,
  },
  messageSub: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 280,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 4,
  },
  actionBtnText: {
    fontSize: 15,
    color: '#FFFFFF',
  },
});

// Skeleton-specific styles (outside StyleSheet for perf — they're static values)
const sk = StyleSheet.create({
  // Grid
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 0,
  },
  gridCell: { width: '50%', padding: 6 },
  gridImage: { width: '100%', aspectRatio: 1 },
  gridBody: { padding: 10, gap: 6 },

  // List
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  listThumb: { width: 88, height: 88 },
  listBody: { flex: 1, gap: 7 },
  listBadges: { flexDirection: 'row', gap: 6 },

  // Details
  detailsHero: { height: 220 },
  detailsSheet: {
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 16,
  },
  detailsChips: { flexDirection: 'row', gap: 8 },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
});
