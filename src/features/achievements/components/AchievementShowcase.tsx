import React, { useMemo } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useTheme } from 'react-native-paper';
import { AppTheme } from '../../../theme/DarkTheme';
import { AchievementItem } from '../../../types/achievement';
import { BadgeVisual } from './BadgeVisual';

interface AchievementShowcaseProps {
  items: AchievementItem[];
  onPressBadge: (code: string) => void;
  onPressViewAll: () => void;
}

export function AchievementShowcase({
  items,
  onPressBadge,
  onPressViewAll,
}: AchievementShowcaseProps) {
  const theme = useTheme() as AppTheme;
  const c = theme.colors;

  // Chỉ giữ huy chương đã mở khóa, không trùng lặp, giữ nguyên thứ tự ghim tối đa 3
  const validShowcase = useMemo(() => {
    const seen = new Set<string>();
    const result: AchievementItem[] = [];
    for (const item of items) {
      if (!item.currentTier) continue;
      if (seen.has(item.code)) continue;
      seen.add(item.code);
      result.push(item);
      if (result.length >= 3) break;
    }
    return result;
  }, [items]);

  if (validShowcase.length === 0) {
    return (
      <TouchableOpacity
        style={[styles.emptyBox, { borderColor: c.outlineVariant, backgroundColor: c.background }]}
        onPress={onPressViewAll}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel="Chưa có huy chương trưng bày. Nhấn để xem bộ sưu tập thành tựu"
      >
        <MaterialCommunityIcons name="trophy-outline" size={20} color={c.onSurfaceVariant} />
        <Text variant="bodySmall" style={{ flex: 1, color: c.onSurfaceVariant }}>
          Chưa ghim huy chương nào. Mở khóa và chọn tối đa 3 huy chương yêu thích để trưng bày!
        </Text>
        <MaterialCommunityIcons name="chevron-right" size={18} color={c.onSurfaceVariant} />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.row}>
      {validShowcase.map((item) => (
        <TouchableOpacity
          key={item.code}
          style={[styles.item, { borderColor: c.outlineVariant, backgroundColor: c.background }]}
          onPress={() => onPressBadge(item.code)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Huy chương ${item.name}`}
        >
          <BadgeVisual code={item.code} tier={item.currentTier} status={item.status} size={44} />
          <Text
            variant="labelSmall"
            numberOfLines={1}
            style={{ color: c.onSurface, fontWeight: '700', marginTop: 6 }}
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  emptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
