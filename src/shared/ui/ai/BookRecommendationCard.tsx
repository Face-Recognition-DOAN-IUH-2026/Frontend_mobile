import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AIBookRecommendation, RecommendationSlotType } from '../../../types/ai';
import type { AppTheme } from '../../../theme/DarkTheme';

const SLOT_META: Record<RecommendationSlotType, { label: string; color: string }> = {
  personalized: { label: 'Dành cho bạn', color: '#3B82F6' },
  cohort: { label: 'Cùng đọc', color: '#06B6D4' },
  trending: { label: 'Xu hướng', color: '#F59E0B' },
  explore: { label: 'Khám phá', color: '#8B5CF6' },
};

interface BookRecommendationCardProps {
  recommendation: AIBookRecommendation;
  compact?: boolean;
  liked?: boolean;
  onLike?: () => void;
  onDismiss?: () => void;
}

export default function BookRecommendationCard({
  recommendation,
  compact = false,
  liked = false,
  onLike,
  onDismiss,
}: BookRecommendationCardProps) {
  const theme = useTheme<AppTheme>();
  const c = theme.colors;
  const coverSize = compact ? 56 : 70;
  const coverH = compact ? 78 : 98;
  const slot = recommendation.slot_type ? SLOT_META[recommendation.slot_type] : null;

  return (
    <View style={[s.card, { backgroundColor: c.surface, borderColor: c.outlineVariant }]}>
      {recommendation.cover_url ? (
        <Image source={{ uri: recommendation.cover_url }} style={[s.cover, { width: coverSize, height: coverH, backgroundColor: c.surfaceVariant }]} />
      ) : (
        <View style={[s.cover, s.coverPlaceholder, { width: coverSize, height: coverH, backgroundColor: c.surfaceVariant }]}>
          <MaterialCommunityIcons name="book" size={compact ? 22 : 28} color={c.primary} />
        </View>
      )}
      <View style={s.info}>
        <View style={s.topMetaRow}>
          {slot ? (
            <View style={[s.slotBadge, { backgroundColor: `${slot.color}20` }]}>
              <Text style={[s.slotText, { color: slot.color }]}>{slot.label}</Text>
            </View>
          ) : <View />}
          {(onLike || onDismiss) ? (
            <View style={s.actionsRow}>
              {onLike ? (
                <TouchableOpacity onPress={onLike} hitSlop={8} accessibilityLabel="Quan tâm">
                  <MaterialCommunityIcons
                    name={liked ? 'heart' : 'heart-outline'}
                    size={18}
                    color={liked ? '#EF4444' : c.onSurfaceVariant}
                  />
                </TouchableOpacity>
              ) : null}
              {onDismiss ? (
                <TouchableOpacity onPress={onDismiss} hitSlop={8} accessibilityLabel="Không quan tâm">
                  <MaterialCommunityIcons name="close" size={18} color={c.onSurfaceVariant} />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>
        <Text style={[s.title, { color: c.onSurface }]} numberOfLines={2}>
          {recommendation.title || 'Không có tên'}
        </Text>
        {recommendation.author ? (
          <Text style={[s.author, { color: c.onSurfaceVariant }]} numberOfLines={1}>
            {recommendation.author}
          </Text>
        ) : null}
        {recommendation.category ? (
          <View style={[s.categoryBadge, { backgroundColor: `${c.primary}20` }]}>
            <Text style={[s.categoryText, { color: c.primary }]}>{recommendation.category}</Text>
          </View>
        ) : null}
        {recommendation.reason ? (
          <Text style={[s.reason, { color: c.onSurfaceVariant }]} numberOfLines={2}>
            {recommendation.reason}
          </Text>
        ) : null}
        <View style={s.scoreRow}>
          <View style={[s.progressBarBg, { backgroundColor: c.surfaceVariant }]}>
            <View style={[s.progressBarFill, { backgroundColor: c.primary, width: `${Math.min((recommendation.relevance_score || 0), 100)}%` }]} />
          </View>
          <Text style={[s.scoreText, { color: c.primary }]}>{recommendation.relevance_score}%</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    marginVertical: 6,
    marginHorizontal: 4,
    padding: 12,
    gap: 12,
  },
  cover: {
    borderRadius: 8,
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  slotBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  slotText: {
    fontSize: 10,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  author: {
    fontSize: 13,
    marginTop: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  reason: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  progressBarBg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },
});
