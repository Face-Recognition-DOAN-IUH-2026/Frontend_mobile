import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ProgressBar, Text, useTheme } from 'react-native-paper';
import { StackNavigationProp } from '@react-navigation/stack';
import { useQueryClient } from '@tanstack/react-query';
import { achievementApi } from '../../../api/achievement';
import { PatronStackParamList } from '../../../navigation/types';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementItem } from '../../../types/achievement';
import { invalidateAchievementOverview, useAchievementOverview } from '../hooks/useAchievementOverview';
import { AchievementShowcase } from '../components/AchievementShowcase';
import { BadgeVisual } from '../components/BadgeVisual';
import { BadgeUnlockModal } from '../components/BadgeUnlockModal';

type Props = {
  navigation: StackNavigationProp<PatronStackParamList, 'Achievements'>;
};

const STATUS_META: Record<string, { label: string; bg: string; fg: string }> = {
  LOCKED: { label: 'Chưa mở khóa', bg: '#E2E8F0', fg: '#475569' },
  IN_PROGRESS: { label: 'Đang tích lũy', bg: '#DBEAFE', fg: '#1D4ED8' },
  UNLOCKED: { label: 'Đã mở khóa', bg: '#DCFCE7', fg: '#15803D' },
  ACTIVE: { label: 'Đang duy trì', bg: '#DCFCE7', fg: '#15803D' },
  AT_RISK: { label: 'Có nguy cơ', bg: '#FEE2E2', fg: '#B91C1C' },
  PAUSED: { label: 'Ân hạn chuỗi', bg: '#FEF3C7', fg: '#B45309' },
  RECOVERED: { label: 'Đã phục hồi', bg: '#D1FAE5', fg: '#047857' },
  EXPIRED: { label: 'Hết mùa', bg: '#F1F5F9', fg: '#64748B' },
};

export default function AchievementsScreen({ navigation }: Props) {
  const theme = useTheme() as AppTheme;
  const c = theme.colors;
  const queryClient = useQueryClient();
  const { data: overview, isLoading, isFetching, refetch } = useAchievementOverview();
  const [dismissedIds, setDismissedIds] = useState<Record<string, true>>({});

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const handleAcknowledge = async (notificationId: string) => {
    setDismissedIds((prev) => ({ ...prev, [notificationId]: true }));
    try {
      await achievementApi.acknowledge([notificationId]);
      await invalidateAchievementOverview(queryClient);
    } catch {
      // ignore network error; next load will retry
    }
  };

  const activeUnlock =
    overview?.newlyUnlocked?.find((n) => !dismissedIds[n.notificationId]) ?? null;
  const activeUnlockName = activeUnlock
    ? overview?.items.find((i) => i.code === activeUnlock.code)?.name
    : undefined;

  const actionColor =
    overview?.recommendedAction.priority === 'HIGH'
      ? '#DC2626'
      : overview?.recommendedAction.priority === 'MEDIUM'
        ? '#D97706'
        : c.primary;

  const trustColor =
    overview?.trustSummary.trust_level === 'good'
      ? '#16A34A'
      : overview?.trustSummary.trust_level === 'warning'
        ? '#D97706'
        : '#DC2626';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: c.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isFetching && !isLoading} onRefresh={() => void refetch()} />}
    >
      {/* Recommended Action / Priority Override Banner */}
      {overview?.recommendedAction ? (
        <View style={[styles.actionBanner, { backgroundColor: c.surface, borderColor: actionColor }]}>
          <MaterialCommunityIcons
            name={overview.recommendedAction.priority === 'HIGH' ? 'alert-circle' : 'lightbulb-on-outline'}
            size={22}
            color={actionColor}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="labelSmall" style={{ color: actionColor, fontWeight: '800' }}>
              {overview.recommendedAction.priority === 'HIGH'
                ? 'ƯU TIÊN BẢO VỆ UY TÍN'
                : 'GỢI Ý HÀNH ĐỘNG TIẾP THEO'}
            </Text>
            <Text variant="bodySmall" style={{ color: c.onSurface }}>
              {overview.recommendedAction.message}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Summary & Trust Read-only Strip */}
      {overview ? (
        <View style={[styles.summaryCard, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
          <View style={styles.summaryRow}>
            <View style={styles.statBox}>
              <Text variant="titleLarge" style={{ fontWeight: '800', color: c.primary }}>
                {overview.summary.unlocked}/{overview.summary.total}
              </Text>
              <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
                Huy chương
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="titleLarge" style={{ fontWeight: '800', color: '#F59E0B' }}>
                {overview.summary.totalTierUnlocks}
              </Text>
              <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
                Cấp đã đạt
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text variant="titleLarge" style={{ fontWeight: '800', color: trustColor }}>
                {overview.trustSummary.trust_score}đ
              </Text>
              <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
                Uy tín (chỉ đọc)
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {/* Personal Achievement Showcase (Always 3 slots) */}
      {overview ? (
        <View style={styles.section}>
          <Text variant="titleSmall" style={[styles.sectionTitle, { color: c.onSurface }]}>
            Tủ trưng bày cá nhân ({overview.showcase.length}/3)
          </Text>
          <View style={[styles.showcaseCard, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
            <AchievementShowcase
              items={overview.showcase}
              onPressBadge={(code) => navigation.navigate('AchievementDetail', { code })}
              onPressViewAll={() => {
                const firstUnlocked = overview.items.find((i) => i.currentTier && !i.isShowcased);
                if (firstUnlocked) {
                  navigation.navigate('AchievementDetail', { code: firstUnlocked.code });
                }
              }}
            />
          </View>
        </View>
      ) : null}

      {/* 6 Evolving Badges Grid */}
      <View style={styles.section}>
        <Text variant="titleSmall" style={[styles.sectionTitle, { color: c.onSurface }]}>
          Bộ sưu tập huy chương
        </Text>

        {isLoading && !overview ? (
          <Text variant="bodyMedium" style={{ color: c.onSurfaceVariant }}>
            Đang tải thành tựu...
          </Text>
        ) : null}

        <View style={styles.list}>
          {(overview?.items || []).map((item: AchievementItem) => (
            <TouchableOpacity
              key={item.code}
              style={[styles.badgeCard, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}
              onPress={() => navigation.navigate('AchievementDetail', { code: item.code })}
              activeOpacity={0.8}
            >
              <BadgeVisual code={item.code} tier={item.currentTier} status={item.status} size={68} />

              <View style={styles.badgeInfo}>
                <View style={styles.badgeHeader}>
                  <Text variant="titleSmall" style={{ fontWeight: '700', flex: 1, color: c.onSurface }}>
                    {item.name}
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: (STATUS_META[item.status] || STATUS_META.LOCKED).bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        { color: (STATUS_META[item.status] || STATUS_META.LOCKED).fg },
                      ]}
                      numberOfLines={1}
                    >
                      {(STATUS_META[item.status] || STATUS_META.LOCKED).label}
                    </Text>
                  </View>
                </View>

                <Text variant="bodySmall" numberOfLines={2} style={{ color: c.onSurfaceVariant }}>
                  {item.description}
                </Text>

                <View style={styles.progressWrap}>
                  <ProgressBar
                    progress={Math.min(1, item.progressPct / 100)}
                    color={item.status === 'AT_RISK' ? '#EF4444' : c.primary}
                    style={styles.progressBar}
                  />
                  <Text variant="labelSmall" style={{ color: c.onSurfaceVariant }}>
                    {item.currentValue}/{item.targetValue}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <BadgeUnlockModal
        notification={activeUnlock}
        badgeName={activeUnlockName}
        onAcknowledge={handleAcknowledge}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  actionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  summaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: {
    alignItems: 'center',
    gap: 2,
  },
  section: { gap: 10 },
  sectionTitle: { fontWeight: '800' },
  showcaseCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingTop: 12,
  },
  list: { gap: 12 },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  badgeInfo: {
    flex: 1,
    gap: 6,
  },
  badgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    flexShrink: 0,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  progressBar: {
    flex: 1,
    height: 7,
    borderRadius: 4,
  },
});
