import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { AchievementStatus, AchievementTier } from '../../../types/achievement';
import { resolveBadgeImage } from '../assetRegistry';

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

const STATE_ICON: Partial<
  Record<AchievementStatus, { icon: keyof typeof MaterialCommunityIcons.glyphMap; bg: string }>
> = {
  LOCKED: { icon: 'lock', bg: '#64748B' },
  AT_RISK: { icon: 'alert', bg: '#DC2626' },
  PAUSED: { icon: 'pause', bg: '#D97706' },
  RECOVERED: { icon: 'refresh', bg: '#16A34A' },
};

export function BadgeVisual({
  code,
  tier,
  status,
  size = 72,
  showStateBadge = true,
}: BadgeVisualProps) {
  const badgeSource = resolveBadgeImage(code, tier);
  const isLocked = status === 'LOCKED' || !tier;
  const tierMeta = tier ? TIER_LABEL[tier] : null;
  const stateMeta = STATE_ICON[status];
  const stateSize = Math.max(18, Math.round(size * 0.28));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      {badgeSource ? (
        <Image
          source={badgeSource}
          style={{
            width: size,
            height: size,
            opacity: isLocked ? 0.55 : 1,
          }}
          resizeMode="contain"
        />
      ) : null}

      {tierMeta && !isLocked ? (
        <View style={[styles.tierPill, { backgroundColor: tierMeta.color }]}>
          <Text style={styles.tierText}>{tierMeta.label}</Text>
        </View>
      ) : null}

      {showStateBadge && stateMeta ? (
        <View
          style={[
            styles.stateCircle,
            {
              width: stateSize,
              height: stateSize,
              borderRadius: stateSize / 2,
              backgroundColor: stateMeta.bg,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={stateMeta.icon}
            size={Math.max(10, Math.round(stateSize * 0.6))}
            color="#FFFFFF"
          />
        </View>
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
  stateCircle: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});
