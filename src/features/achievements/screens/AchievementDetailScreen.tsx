import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { RouteProp } from '@react-navigation/native';
import { Button, Chip, Text, useTheme } from 'react-native-paper';
import { useQueryClient } from '@tanstack/react-query';
import { achievementApi } from '../../../api/achievement';
import { PatronStackParamList } from '../../../navigation/types';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementDetailResponse, AchievementTier } from '../../../types/achievement';
import { invalidateAchievementOverview, useAchievementOverview } from '../hooks/useAchievementOverview';
import { BadgeVisual } from '../components/BadgeVisual';

type Props = {
  route: RouteProp<PatronStackParamList, 'AchievementDetail'>;
};

const TIER_COLOR: Record<AchievementTier, string> = {
  bronze: '#B45309',
  silver: '#64748B',
  gold: '#D97706',
  diamond: '#0284C7',
};

const HOW_TO_EARN: Record<string, string[]> = {
  ON_TIME_MASTER: [
    'Mượn sách tại thư viện hoặc qua Kiosk và trả sách đúng hoặc trước ngày hết hạn.',
    'Không phát sinh tiền phạt quá hạn hay hư hỏng sách.',
    'Mỗi lần trả đúng hạn liên tiếp sẽ tăng chuỗi (+1). Nếu lỡ trễ nhẹ ≤ 1 ngày, hệ thống tự động ân hạn 1 lần mỗi 30 ngày.',
  ],
  KNOWLEDGE_BOOKWORM: [
    'Hoàn tất mượn và trả các đầu sách khác nhau (tính theo đầu sách duy nhất).',
    'Mượn lặp lại cùng một cuốn sách sẽ không tính thêm lượt mới.',
    'Thời gian giữ sách hợp lệ tối thiểu 1 giờ trước khi trả.',
  ],
  GENRE_EXPLORER: [
    'Mượn và hoàn tất trả sách thuộc nhiều thể loại khác nhau.',
    'Thử khám phá thêm sách giáo trình, tham khảo, kỹ năng hoặc ngoại ngữ để mở khóa các cấp cao hơn.',
  ],
  EXAM_WARRIOR: [
    'Mượn và hoàn tất trả sách đúng hạn trong khoảng thời gian diễn ra chiến dịch mùa thi.',
    'Mỗi chiến dịch mùa thi sẽ lưu thành tích riêng để bạn tích lũy qua các học kỳ.',
  ],
  TRUST_GUARDIAN: [
    'Duy trì Điểm Uy Tín trong vùng Tốt (từ 70đ trở lên) khi hoàn tất các lượt trả sách đúng hạn.',
    'Nếu Điểm Uy Tín xuống dưới vùng Tốt, trạng thái chuyển sang Có nguy cơ và sẽ tự phục hồi khi bạn trả hết sách quá hạn / cải thiện điểm.',
  ],
  NIGHT_READER: [
    'Thực hiện trả sách đúng hạn hoặc ghi nhận phiên tra cứu/học tập trên ứng dụng trong khung giờ chiều tối (17:00 – 23:59).',
    'Mỗi ngày hợp lệ tính tối đa 1 lần và yêu cầu không có sách đang quá hạn.',
  ],
};

export default function AchievementDetailScreen({ route }: Props) {
  const { code } = route.params;
  const theme = useTheme() as AppTheme;
  const c = theme.colors;
  const queryClient = useQueryClient();
  const { data: overview } = useAchievementOverview();
  const [detail, setDetail] = useState<AchievementDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingShowcase, setSavingShowcase] = useState(false);

  const rotateY = useRef(new Animated.Value(0)).current;
  const baseDeg = useRef(0);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .runOnJS(true)
        .activeOffsetX([-8, 8])
        .failOffsetY([-12, 12])
        .onUpdate((e) => {
          rotateY.setValue(baseDeg.current + e.translationX * 0.9);
        })
        .onEnd((e) => {
          const nextBase = baseDeg.current + e.translationX * 0.9;
          baseDeg.current = nextBase;
          Animated.spring(rotateY, {
            toValue: Math.round(nextBase / 180) * 180,
            useNativeDriver: true,
            friction: 7,
            tension: 45,
          }).start(({ finished }) => {
            if (finished) {
              baseDeg.current = Math.round(nextBase / 180) * 180;
            }
          });
        }),
    [rotateY],
  );

  const tapGesture = useMemo(
    () =>
      Gesture.Tap()
        .runOnJS(true)
        .onEnd(() => {
          const target = baseDeg.current + 360;
          baseDeg.current = target;
          Animated.timing(rotateY, {
            toValue: target,
            duration: 650,
            useNativeDriver: true,
          }).start();
        }),
    [rotateY],
  );

  const stageGesture = useMemo(() => Gesture.Race(panGesture, tapGesture), [panGesture, tapGesture]);

  const loadDetail = useCallback(async () => {
    try {
      setLoading(true);
      const data = await achievementApi.getDetail(code);
      setDetail(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handlePinShowcase = async () => {
    if (!detail) return;
    try {
      setSavingShowcase(true);
      const currentOverview = overview ?? (await achievementApi.getOverview());
      const currentCodes = currentOverview.showcase.map((s) => s.code);
      const alreadyPinned = currentCodes.includes(detail.code);
      const nextCodes = alreadyPinned
        ? currentCodes.filter((x) => x !== detail.code)
        : [...currentCodes.slice(0, 2), detail.code];
      await achievementApi.updateShowcase(nextCodes);
      await invalidateAchievementOverview(queryClient);
      setDetail((prev) => (prev ? { ...prev, isShowcased: !alreadyPinned } : prev));
    } catch {
      // ignore
    } finally {
      setSavingShowcase(false);
    }
  };

  if (loading && !detail) {
    return (
      <View style={[styles.center, { backgroundColor: c.background }]}>
        <Text style={{ color: c.onSurfaceVariant }}>Đang tải chi tiết huy chương...</Text>
      </View>
    );
  }

  if (!detail) {
    return (
      <View style={[styles.center, { backgroundColor: c.background }]}>
        <Text style={{ color: c.error }}>Không tìm thấy huy chương.</Text>
      </View>
    );
  }

  const spin = rotateY.interpolate({
    inputRange: [-360, 0, 360],
    outputRange: ['-360deg', '0deg', '360deg'],
  });

  const tips = HOW_TO_EARN[detail.code] || [];

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      {/* Interactive Stage */}
      <GestureDetector gesture={stageGesture}>
        <View style={[styles.stage, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
          <View style={[styles.pedestalHalo, { borderColor: c.outlineVariant }]}>
            <Animated.View style={{ transform: [{ perspective: 900 }, { rotateY: spin }] }}>
              <BadgeVisual code={detail.code} tier={detail.currentTier} status={detail.status} size={148} />
            </Animated.View>
          </View>
          <Text variant="labelSmall" style={{ color: c.onSurfaceVariant, marginTop: 14 }}>
            Vuốt ngang hoặc chạm để xoay huy chương
          </Text>
        </View>
      </GestureDetector>

      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
        <Text variant="titleLarge" style={{ fontWeight: '800', color: c.onSurface }}>
          {detail.name}
        </Text>
        <Text variant="bodyMedium" style={{ color: c.onSurfaceVariant }}>
          {detail.description}
        </Text>

        <View style={styles.metaRow}>
          <Chip compact>Tiến độ: {detail.currentValue}/{detail.targetValue}</Chip>
          {detail.bestStreak > 0 ? <Chip compact>Kỷ lục chuỗi: {detail.bestStreak}</Chip> : null}
          {detail.isSeasonal && detail.seasonConfig ? (
            <Chip compact>
              Mùa thi: {detail.seasonConfig.startDate} → {detail.seasonConfig.endDate}
            </Chip>
          ) : null}
        </View>

        {detail.currentTier ? (
          <Button
            mode={detail.isShowcased ? 'contained-tonal' : 'outlined'}
            loading={savingShowcase}
            disabled={savingShowcase}
            onPress={handlePinShowcase}
            style={{ marginTop: 8 }}
          >
            {detail.isShowcased
              ? 'Bỏ ghim khỏi Tủ trưng bày'
              : `Ghim lên Tủ trưng bày (${overview?.showcase.length ?? 0}/3)`}
          </Button>
        ) : null}
      </View>

      {/* Recorded Progress Details (Genres / Unique Books / Dates) */}
      {(detail.progressDetails?.completedGenres?.length ||
        detail.progressDetails?.completedBooks?.length ||
        detail.progressDetails?.completedDates?.length) ? (
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
          <View style={styles.guideHeader}>
            <MaterialCommunityIcons name="check-decagram" size={18} color="#16A34A" />
            <Text variant="titleSmall" style={{ fontWeight: '800', color: c.onSurface }}>
              Đã ghi nhận tiến độ
            </Text>
          </View>

          {detail.progressDetails?.completedGenres?.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {detail.progressDetails.completedGenres.map((g) => (
                <Chip key={g} compact icon="tag-outline">
                  {g}
                </Chip>
              ))}
            </View>
          ) : null}

          {detail.progressDetails?.completedBooks?.length ? (
            <View style={{ gap: 6 }}>
              {detail.progressDetails.completedBooks.map((b) => (
                <View key={b.id} style={styles.tipRow}>
                  <MaterialCommunityIcons name="check-circle" size={16} color="#16A34A" />
                  <Text variant="bodySmall" style={{ flex: 1, color: c.onSurface }}>
                    {b.title}
                    {b.categories ? ` (${b.categories})` : ''}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {detail.progressDetails?.completedDates?.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {detail.progressDetails.completedDates.map((d) => (
                <Chip key={d} compact icon="calendar-check">
                  {d}
                </Chip>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {/* How to Earn Guide */}
      {tips.length > 0 ? (
        <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
          <View style={styles.guideHeader}>
            <MaterialCommunityIcons name="compass-rose" size={18} color={c.primary} />
            <Text variant="titleSmall" style={{ fontWeight: '800', color: c.onSurface }}>
              Hướng dẫn cách đạt được
            </Text>
          </View>
          {tips.map((tip, idx) => (
            <View key={idx} style={styles.tipRow}>
              <Text variant="bodySmall" style={{ color: c.primary, fontWeight: '800' }}>
                {idx + 1}.
              </Text>
              <Text variant="bodySmall" style={{ flex: 1, color: c.onSurfaceVariant, lineHeight: 19 }}>
                {tip}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Tier Progression */}
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
        <Text variant="titleSmall" style={{ fontWeight: '800', color: c.onSurface }}>
          Các cấp tiến hóa
        </Text>
        {detail.tiers.map((t) => {
          const reached = detail.currentValue >= t.target;
          return (
            <View key={t.tier} style={styles.tierRow}>
              <View style={styles.tierLabelWrap}>
                <MaterialCommunityIcons
                  name={t.tier === 'diamond' ? 'diamond-stone' : 'medal'}
                  size={20}
                  color={TIER_COLOR[t.tier]}
                />
                <Text variant="bodyMedium" style={{ fontWeight: '700', color: reached ? '#16A34A' : c.onSurfaceVariant }}>
                  {t.tier.toUpperCase()}
                </Text>
              </View>
              <Text variant="bodySmall" style={{ color: reached ? '#16A34A' : c.onSurfaceVariant, fontWeight: reached ? '700' : '400' }}>
                Mục tiêu: {t.target} {reached ? '✓ Đã đạt' : ''}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 32 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stage: {
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pedestalHalo: {
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  guideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  tierRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  tierLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
