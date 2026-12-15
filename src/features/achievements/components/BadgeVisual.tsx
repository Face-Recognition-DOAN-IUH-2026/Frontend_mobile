import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { AchievementStatus, AchievementTier } from '../../../types/achievement';

interface BadgeVisualProps {
  code: string;
  tier: AchievementTier | null;
  status: AchievementStatus;
  size?: number;
  showStateBadge?: boolean;
}

const TIER_PALETTE: Record<
  AchievementTier | 'locked',
  { ring: string; inner: string; accent: string; label: string }
> = {
  locked: { ring: '#4B5563', inner: '#1F2937', accent: '#9CA3AF', label: 'Chưa mở' },
  bronze: { ring: '#B45309', inner: '#1E3A8A', accent: '#F59E0B', label: 'Đồng' },
  silver: { ring: '#94A3B8', inner: '#1E3A8A', accent: '#E2E8F0', label: 'Bạc' },
  gold: { ring: '#D97706', inner: '#1D4ED8', accent: '#FACC15', label: 'Vàng' },
  diamond: { ring: '#38BDF8', inner: '#1E40AF', accent: '#BAE6FD', label: 'Kim Cương' },
};

const BADGE_ICON: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  ON_TIME_MASTER: 'clock-check-outline',
  KNOWLEDGE_BOOKWORM: 'book-open-page-variant',
  GENRE_EXPLORER: 'compass-outline',
  EXAM_WARRIOR: 'sword-cross',
  TRUST_GUARDIAN: 'shield-check',
  NIGHT_READER: 'moon-waning-crescent',
};

const STATE_BADGE: Partial<Record<AchievementStatus, { icon: keyof typeof MaterialCommunityIcons.glyphMap; color: string }>> = {
  LOCKED: { icon: 'lock', color: '#6B7280' },
  AT_RISK: { icon: 'alert', color: '#EF4444' },
  PAUSED: { icon: 'pause', color: '#F59E0B' },
  RECOVERED: { icon: 'refresh', color: '#10B981' },
};

export function BadgeVisual({
  code,
  tier,
  status,
  size = 72,
  showStateBadge = true,
}: BadgeVisualProps) {
  const palette = tier && status !== 'LOCKED' ? TIER_PALETTE[tier] : TIER_PALETTE.locked;
  const iconName = BADGE_ICON[code] || 'medal';
  const stateOverlay = STATE_BADGE[status];

  return (
    <View
      style={[
        styles.outerRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: palette.ring,
          backgroundColor: palette.inner,
          opacity: status === 'LOCKED' ? 0.65 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.innerGlow,
          {
            width: size - 12,
            height: size - 12,
            borderRadius: (size - 12) / 2,
            borderColor: palette.accent,
          },
        ]}
      >
        <MaterialCommunityIcons name={iconName} size={Math.round(size * 0.42)} color={palette.accent} />
      </View>

      {tier ? (
        <View style={[styles.tierPill, { backgroundColor: palette.ring }]}>
          <Text style={styles.tierText}>{palette.label}</Text>
        </View>
      ) : null}

      {showStateBadge && stateOverlay ? (
        <View style={[styles.stateDot, { backgroundColor: stateOverlay.color }]}>
          <MaterialCommunityIcons name={stateOverlay.icon} size={12} color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outerRing: {
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  innerGlow: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierPill: {
    position: 'absolute',
    bottom: -6,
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
  stateDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
});
