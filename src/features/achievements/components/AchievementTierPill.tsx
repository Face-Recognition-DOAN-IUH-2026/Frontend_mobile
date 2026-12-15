import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { AchievementTier } from '../../../types/achievement';
import { getTierTheme } from '../tierTheme';

interface AchievementTierPillProps {
  tier: AchievementTier | null;
  unlockedCount: number;
  totalCount: number;
}

export function AchievementTierPill({ tier, unlockedCount, totalCount }: AchievementTierPillProps) {
  const theme = getTierTheme(tier);
  const labelText = `${theme.label} • ${unlockedCount}/${totalCount} huy chương`;

  return (
    <View
      style={[
        styles.pill,
        {
          borderColor: theme.borderColor,
          backgroundColor: 'rgba(15, 23, 42, 0.35)',
        },
      ]}
      accessibilityRole="text"
      accessibilityLabel={labelText}
    >
      <MaterialCommunityIcons name={theme.iconName} size={14} color={theme.badgeTextColor} />
      <Text style={[styles.text, { color: theme.badgeTextColor }]} numberOfLines={1}>
        {labelText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
