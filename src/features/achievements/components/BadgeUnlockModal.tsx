import React from 'react';
import { Image, Modal, StyleSheet, View } from 'react-native';
import { Button, Text, useTheme } from 'react-native-paper';
import { AppTheme } from '../../../theme/DarkTheme';
import { NewlyUnlockedNotification } from '../../../types/achievement';
import { EFFECT_ASSETS } from '../assetRegistry';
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
          <Image source={EFFECT_ASSETS.sparkles} style={styles.sparkles} resizeMode="contain" />

          <Image source={EFFECT_ASSETS.unlockHero} style={styles.heroBanner} resizeMode="contain" />

          <View style={styles.badgeWrap}>
            <Image
              source={notification.tier === 'diamond' ? EFFECT_ASSETS.blueRing : EFFECT_ASSETS.goldRing}
              style={styles.ringGlow}
              resizeMode="contain"
            />
            <BadgeVisual
              code={notification.code}
              tier={notification.tier}
              status="UNLOCKED"
              size={124}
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
    backgroundColor: 'rgba(0,0,0,0.7)',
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
    gap: 10,
    overflow: 'hidden',
  },
  sparkles: {
    position: 'absolute',
    top: 0,
    width: 320,
    height: 110,
    opacity: 0.75,
  },
  heroBanner: {
    width: 240,
    height: 92,
  },
  badgeWrap: {
    marginVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringGlow: {
    position: 'absolute',
    width: 170,
    height: 170,
    opacity: 0.65,
  },
  button: {
    width: '100%',
    borderRadius: 12,
    marginTop: 6,
  },
});
