import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { AchievementStatus, AchievementTier } from '../../../types/achievement';
import { resolveBadgeImage, STATE_ASSETS } from '../assetRegistry';

interface BadgeVisualProps {
  code: string;
  tier: AchievementTier | null;
  status: AchievementStatus;
  size?: number;
  showStateBadge?: boolean;
}

const TIER_LABEL: Record<AchievementTier, { label: string; color: string }> = {
  bronze: { label: 'Đồng', color: '#B45309' },
  silver: { label: 'Bạc', color: '#64748B' },
  gold: { label: 'Vàng', color: '#D97706' },
  diamond: { label: 'Kim Cương', color: '#0284C7' },
};

export function BadgeVisual({
  code,
  tier,
  status,
  size = 72,
  showStateBadge = true,
}: BadgeVisualProps) {
  const badgeSource = resolveBadgeImage(code, tier);
  const stateSource = STATE_ASSETS[status];
  const isLocked = status === 'LOCKED' || !tier;
  const tierMeta = tier ? TIER_LABEL[tier] : null;
  const stateSize = Math.max(20, Math.round(size * 0.32));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {badgeSource ? (
        <Image
          source={badgeSource}
          style={[
            styles.badgeImage,
            {
              width: size,
              height: size,
              opacity: isLocked ? 0.38 : 1,
            },
          ]}
          resizeMode="contain"
        />
      ) : null}

      {tierMeta && !isLocked ? (
        <View style={[styles.tierPill, { backgroundColor: tierMeta.color }]}>
          <Text style={styles.tierText}>{tierMeta.label}</Text>
        </View>
      ) : null}

      {showStateBadge && stateSource ? (
        <Image
          source={stateSource}
          style={[
            styles.stateOverlay,
            {
              width: stateSize,
              height: stateSize,
            },
          ]}
          resizeMode="contain"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeImage: {
    borderRadius: 12,
  },
  tierPill: {
    position: 'absolute',
    bottom: -4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  tierText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  stateOverlay: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
});
