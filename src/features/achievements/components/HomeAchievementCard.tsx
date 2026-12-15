import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button, ProgressBar, Text, useTheme } from 'react-native-paper';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementOverviewResponse } from '../../../types/achievement';
import { selectHomeDisplayBadge } from '../tierTheme';
import { BadgeVisual } from './BadgeVisual';

interface HomeAchievementCardProps {
  overview: AchievementOverviewResponse | undefined;
  isLoading: boolean;
  isError: boolean;
  onPressAchievements: () => void;
  onPressBadge: (code: string) => void;
  onPressActionTarget?: () => void;
}

export { selectHomeDisplayBadge };

export function HomeAchievementCard({
  overview,
  isLoading,
  isError,
  onPressAchievements,
  onPressBadge,
  onPressActionTarget,
}: HomeAchievementCardProps) {
  const theme = useTheme() as AppTheme;
  const c = theme.colors;

  const displayBadge = useMemo(() => selectHomeDisplayBadge(overview), [overview]);

  if (isError || (!isLoading && !overview)) {
    return null;
  }

  if (isLoading && !overview) {
    return (
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
        <Text variant="bodySmall" style={{ color: c.onSurfaceVariant }}>
          Đang tải tiến độ thành tựu...
        </Text>
      </View>
    );
  }

  if (!overview) return null;

  const action = overview.recommendedAction;
  const isPriorityOverride = action.priority === 'HIGH' || action.priority === 'MEDIUM';

  // Mode A: Priority Override (HIGH > MEDIUM)
  if (isPriorityOverride) {
    const accent = action.priority === 'HIGH' ? '#DC2626' : '#D97706';
    return (
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: accent }]}>
        <View style={styles.overrideRow}>
          <MaterialCommunityIcons
            name={action.priority === 'HIGH' ? 'alert-circle' : 'shield-alert-outline'}
            size={24}
            color={accent}
          />
          <View style={{ flex: 1, gap: 3 }}>
            <Text variant="labelSmall" style={{ color: accent, fontWeight: '800' }}>
              {action.priority === 'HIGH' ? 'CẢNH BÁO QUÁ HẠN' : 'BẢO VỆ ĐIỂM UY TÍN'}
            </Text>
            <Text variant="bodySmall" style={{ color: c.onSurface }}>
              {action.message}
            </Text>
          </View>
        </View>
        <View style={styles.footerRow}>
          <Button
            mode="text"
            compact
            onPress={onPressActionTarget || onPressAchievements}
            textColor={accent}
          >
            Kiểm tra ngay
          </Button>
          <Button mode="text" compact onPress={onPressAchievements}>
            Xem thành tựu ({overview.summary.unlocked}/{overview.summary.total})
          </Button>
        </View>
      </View>
    );
  }

  // Mode B: Achievement Showcase
  if (!displayBadge) return null;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}
      onPress={() => onPressBadge(displayBadge.code)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`Thành tựu nổi bật ${displayBadge.name}`}
    >
      <View style={styles.showcaseRow}>
        <BadgeVisual
          code={displayBadge.code}
          tier={displayBadge.currentTier}
          status={displayBadge.status}
          size={52}
        />
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.titleLine}>
            <Text variant="labelSmall" style={{ color: c.primary, fontWeight: '800' }}>
              THÀNH TỰU NỔI BẬT
            </Text>
            <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
              {overview.summary.unlocked}/{overview.summary.total} đã mở
            </Text>
          </View>
          <Text variant="titleSmall" style={{ fontWeight: '700', color: c.onSurface }} numberOfLines={1}>
            {displayBadge.name}
          </Text>
          <View style={styles.progressRow}>
            <ProgressBar
              progress={Math.min(1, displayBadge.progressPct / 100)}
              color={c.primary}
              style={styles.progressBar}
            />
            <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
              {displayBadge.currentValue}/{displayBadge.targetValue}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footerRow}>
        <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
          Nhấn vào huy chương để xem hướng dẫn
        </Text>
        <Button mode="text" compact onPress={onPressAchievements}>
          Khám phá thành tựu
        </Button>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 14,
    gap: 8,
  },
  overrideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  showcaseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
