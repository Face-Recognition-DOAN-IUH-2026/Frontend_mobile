import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, PanResponder, ScrollView, StyleSheet, View } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { Button, Chip, Text, useTheme } from 'react-native-paper';
import { achievementApi } from '../../../api/achievement';
import { PatronStackParamList } from '../../../navigation/types';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementDetailResponse } from '../../../types/achievement';
import { EFFECT_ASSETS, TIER_GEM_ASSETS } from '../assetRegistry';
import { BadgeVisual } from '../components/BadgeVisual';

type Props = {
  route: RouteProp<PatronStackParamList, 'AchievementDetail'>;
};

export default function AchievementDetailScreen({ route }: Props) {
  const { code } = route.params;
  const theme = useTheme() as AppTheme;
  const c = theme.colors;
  const [detail, setDetail] = useState<AchievementDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showcaseSaved, setShowcaseSaved] = useState(false);

  const rotateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        rotateY.setValue(Math.max(-35, Math.min(35, g.dx * 0.35)));
      },
      onPanResponderRelease: () => {
        Animated.spring(rotateY, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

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
      const overview = await achievementApi.getOverview();
      const currentCodes = overview.showcase.map((s) => s.code);
      const nextCodes = currentCodes.includes(detail.code)
        ? currentCodes.filter((x) => x !== detail.code)
        : [...currentCodes.slice(0, 2), detail.code];
      await achievementApi.updateShowcase(nextCodes);
      setShowcaseSaved(true);
    } catch {
      // ignore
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
    inputRange: [-35, 35],
    outputRange: ['-22deg', '22deg'],
  });

  return (
    <ScrollView style={[styles.container, { backgroundColor: c.background }]} contentContainerStyle={styles.content}>
      {/* Interactive 3D-ready / 2D Fallback Stage */}
      <View
        style={[styles.stage, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}
        {...panResponder.panHandlers}
      >
        <Image
          source={detail.currentTier === 'diamond' ? EFFECT_ASSETS.blueRing : EFFECT_ASSETS.goldRing}
          style={styles.stageGlow}
          resizeMode="contain"
        />
        <Animated.View style={{ transform: [{ perspective: 800 }, { rotateY: spin }] }}>
          <BadgeVisual code={detail.code} tier={detail.currentTier} status={detail.status} size={156} />
        </Animated.View>
        <Text variant="labelSmall" style={{ color: c.onSurfaceVariant, marginTop: 14 }}>
          Vuốt ngang để xoay huy chương
        </Text>
      </View>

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
          <Chip compact>Phiên bản luật v{detail.definitionVersion}</Chip>
        </View>

        {detail.currentTier ? (
          <Button mode="outlined" onPress={handlePinShowcase} style={{ marginTop: 8 }}>
            {showcaseSaved ? 'Đã cập nhật Tủ trưng bày' : 'Ghim / Bỏ ghim Tủ trưng bày'}
          </Button>
        ) : null}
      </View>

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
                <Image source={TIER_GEM_ASSETS[t.tier]} style={styles.tierGem} resizeMode="contain" />
                <Text variant="bodyMedium" style={{ fontWeight: '700', color: reached ? '#16A34A' : c.onSurfaceVariant }}>
                  {t.tier.toUpperCase()}
                </Text>
              </View>
              <Text variant="bodySmall" style={{ color: c.onSurfaceVariant }}>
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
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  stageGlow: {
    position: 'absolute',
    width: 240,
    height: 180,
    opacity: 0.55,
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
  tierGem: {
    width: 22,
    height: 22,
  },
});
