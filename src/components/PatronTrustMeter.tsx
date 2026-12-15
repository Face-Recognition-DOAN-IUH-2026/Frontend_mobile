import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PatronTrustAssessment } from '../types';

interface PatronTrustMeterProps {
  assessment: PatronTrustAssessment | null | undefined;
  compact?: boolean;
}

export default function PatronTrustMeter({ assessment, compact = false }: PatronTrustMeterProps) {
  const theme = useTheme();
  if (!assessment) return null;

  const score = Math.max(0, Math.min(100, assessment.trust_score));
  const level = assessment.trust_level;
  const goodThreshold = assessment.good_threshold || 70;
  const warningThreshold = assessment.warning_threshold || 40;

  const accentColor =
    level === 'good' ? '#16A34A' : level === 'warning' ? '#D97706' : '#DC2626';

  const iconName =
    level === 'good'
      ? 'shield-check-outline'
      : level === 'warning'
        ? 'alert-outline'
        : 'shield-alert-outline';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: accentColor,
          padding: compact ? 12 : 14,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name={iconName} size={18} color={accentColor} />
          <Text variant="titleSmall" style={[styles.title, { color: theme.colors.onSurface }]}>
            Điểm Uy Tín: {score}/100
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: `${accentColor}1A` }]}>
          <Text style={[styles.statusPillText, { color: accentColor }]} numberOfLines={1}>
            {assessment.trust_label}
          </Text>
        </View>
      </View>

      {/* Thanh đo 3 vùng màu */}
      <View style={styles.barWrap}>
        <View style={[styles.barTrack, { borderColor: theme.colors.outlineVariant }]}>
          <View style={{ width: `${warningThreshold}%`, backgroundColor: 'rgba(220,38,38,0.22)' }} />
          <View style={{ width: `${Math.max(0, goodThreshold - warningThreshold)}%`, backgroundColor: 'rgba(217,119,6,0.22)' }} />
          <View style={{ width: `${Math.max(0, 100 - goodThreshold)}%`, backgroundColor: 'rgba(22,163,74,0.22)' }} />
        </View>
        <View style={[styles.barFill, { width: `${score}%`, backgroundColor: accentColor }]} />
      </View>

      <View style={styles.scaleRow}>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>0</Text>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>{warningThreshold}</Text>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>{goodThreshold}</Text>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>100</Text>
      </View>

      <View style={styles.metaRow}>
        <Text variant="labelSmall" style={[styles.metaPill, { color: theme.colors.onSurfaceVariant, borderColor: theme.colors.outlineVariant }]}>
          Hạn mức: {assessment.recommended_max_books}/{assessment.configured_max_books} cuốn
        </Text>
        <Text variant="labelSmall" style={[styles.metaPill, { color: theme.colors.onSurfaceVariant, borderColor: theme.colors.outlineVariant }]}>
          Nhắc trước: {assessment.reminder_days_before} ngày
        </Text>
      </View>

      {!compact && assessment.factors.length > 0 ? (
        <View style={styles.factorsList}>
          {assessment.factors.map((f) => (
            <Text key={f.code} variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              • {f.label} ({f.delta === 0 ? 'Lưu ý' : `${f.delta > 0 ? `+${f.delta}` : f.delta}đ`}): {f.detail}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontWeight: '700',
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
  barWrap: {
    position: 'relative',
    height: 10,
    justifyContent: 'center',
  },
  barTrack: {
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  barFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: 10,
    borderRadius: 5,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaPill: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  factorsList: {
    gap: 3,
    paddingTop: 4,
  },
});
