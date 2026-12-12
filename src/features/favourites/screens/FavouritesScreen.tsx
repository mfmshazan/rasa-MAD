import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';

import { Card, EmptyView, Icon, Screen } from '@/components';
import { useAppSelector } from '@/app/hooks';
import { useTheme } from '@/theme/ThemeContext';
import type { AppTabScreenProps } from '@/navigation/types';
import { selectFavouritesList } from '../selectors';

const Separator = () => <View style={styles.separator} />;

export const FavouritesScreen = ({ navigation }: AppTabScreenProps<'Favourites'>) => {
  const { theme } = useTheme();
  const favourites = useAppSelector(selectFavouritesList);

  const openDetails = (mealId: string) => {
    // Favourites is its own tab, so jump into the Home stack's Details screen.
    navigation.navigate('HomeTab', { screen: 'Details', params: { mealId } });
  };

  if (favourites.length === 0) {
    return (
      <Screen>
        <EmptyView
          icon="heart"
          title="No favourites yet"
          subtitle="Save recipes from the Browse tab to see them here."
        />
      </Screen>
    );
  }

  return (
    <Screen edges={['top']}>
      <Text style={[theme.typography.h1, { color: theme.colors.text }]}>Favourites</Text>
      <FlashList
        data={favourites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Card onPress={() => openDetails(item.id)} style={styles.row}>
            <Image
              source={{ uri: item.photoUri ?? item.thumbnail }}
              style={styles.thumb}
              contentFit="cover"
              transition={150}
            />
            <View style={styles.rowBody}>
              <Text
                numberOfLines={1}
                style={[theme.typography.title, { color: theme.colors.text }]}
              >
                {item.name}
              </Text>
              <View style={styles.badges}>
                {item.note ? (
                  <View style={styles.badge}>
                    <Icon name="edit-3" size={13} color={theme.colors.textMuted} />
                    <Text
                      numberOfLines={1}
                      style={[theme.typography.caption, { color: theme.colors.textMuted }]}
                    >
                      {item.note}
                    </Text>
                  </View>
                ) : null}
                {item.photoUri ? (
                  <Icon name="camera" size={14} color={theme.colors.primary} />
                ) : null}
              </View>
            </View>
            <Icon name="chevron-right" size={20} color={theme.colors.textMuted} />
          </Card>
        )}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  list: {
    paddingVertical: 12,
  },
  separator: {
    height: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  rowBody: {
    flex: 1,
    gap: 4,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
});
