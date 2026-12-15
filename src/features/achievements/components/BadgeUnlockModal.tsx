import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, Text, useTheme } from 'react-native-paper';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementTier, NewlyUnlockedNotification } from '../../../types/achievement';
import { getTierTheme } from '../tierTheme';
import { BadgeVisual } from './BadgeVisual';

interface BadgeUnlockModalProps {
  notification: NewlyUnlockedNotification | null;
  badgeName?: string;
  onAcknowledge: (notificationId: string) => void;
}

const TIER_VI_NAME: Record<AchievementTier, string> = {
  bronze: 'Đồng',
  silver: 'Bạc',
  gold: 'Vàng',
  diamond: 'Kim Cương',
};

export function BadgeUnlockModal({ notification, badgeName, onAcknowledge }: BadgeUnlockModalProps) {
  const theme = useTheme() as AppTheme;

  if (!notification) return null;

  const tierTheme = getTierTheme(notification.tier);
  const tierViName = TIER_VI_NAME[notification.tier] || notification.tier;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => onAcknowledge(notification.notificationId)}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: tierTheme.borderColor }]}>
          <View style={styles.banner}>
            <MaterialCommunityIcons name="trophy-award" size={16} color="#FACC15" />
            <Text style={styles.bannerText}>CHÚC MỪNG MỞ KHÓA HUY CHƯƠNG!</Text>
          </View>

          <View
            style={[
              styles.badgePedestal,
              {
                backgroundColor: tierTheme.surfaceTint,
                borderColor: tierTheme.borderColor,
              },
            ]}
          >
            <BadgeVisual
              code={notification.code}
              tier={notification.tier}
              status="UNLOCKED"
              size={128}
              showStateBadge={false}
            />
          </View>

          <Text variant="titleMedium" style={{ fontWeight: '800', textAlign: 'center', color: theme.colors.onSurface }}>
            {badgeName || notification.code}
          </Text>
          <Text variant="bodySmall" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant, lineHeight: 20 }}>
            Bạn vừa đạt cấp <Text style={{ fontWeight: '800', color: tierTheme.borderColor }}>{tierViName}</Text> cho thành tựu này. Tiếp tục duy trì thói quen đọc sách tuyệt vời nhé!
          </Text>

          <Button
            mode="contained"
            onPress={() => onAcknowledge(notification.notificationId)}
            style={styles.button}
          >
            Tuyệt vời!
          </Button>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 2,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  bannerText: {
    color: '#FACC15',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  badgePedestal: {
    width: 164,
    height: 164,
    borderRadius: 82,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  button: {
    width: '100%',
    borderRadius: 12,
    marginTop: 6,
  },
});
