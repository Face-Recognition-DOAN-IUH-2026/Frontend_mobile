import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { AppTheme } from '../../../theme/DarkTheme';
import { NewlyUnlockedNotification } from '../../../types/achievement';
import { BadgeVisual } from './BadgeVisual';

interface BadgeUnlockModalProps {
  notification: NewlyUnlockedNotification | null;
  badgeName?: string;
  onAcknowledge: (notificationId: string) => void;
}

export function BadgeUnlockModal({ notification, badgeName, onAcknowledge }: BadgeUnlockModalProps) {
  const theme = useTheme() as AppTheme;

  if (!notification) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => onAcknowledge(notification.notificationId)}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: '#F59E0B' }]}>
          <View style={styles.banner}>
            <Text style={styles.bannerText}>CHÚC MỪNG MỞ KHÓA HUY CHƯƠNG!</Text>
          </View>

          <View style={styles.badgeWrap}>
            <BadgeVisual
              code={notification.code}
              tier={notification.tier}
              status="UNLOCKED"
              size={112}
              showStateBadge={false}
            />
          </View>

          <Text variant="titleMedium" style={{ fontWeight: '800', textAlign: 'center', color: theme.colors.onSurface }}>
            {badgeName || notification.code}
          </Text>
          <Text variant="bodySmall" style={{ textAlign: 'center', color: theme.colors.onSurfaceVariant }}>
            Bạn vừa đạt cấp {notification.tier.toUpperCase()} cho thành tựu này. Tiếp tục duy trì thói quen đọc sách tuyệt vời nhé!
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
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    borderWidth: 2,
    padding: 20,
    alignItems: 'center',
    gap: 14,
  },
  banner: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FACC15',
  },
  bannerText: {
    color: '#FACC15',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  badgeWrap: {
    marginVertical: 8,
  },
  button: {
    width: '100%',
    borderRadius: 12,
    marginTop: 4,
  },
});
