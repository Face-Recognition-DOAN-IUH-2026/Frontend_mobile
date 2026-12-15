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

  // Chỉ giữ huy chương đã mở khóa, không trùng lặp, tối đa 3 slot cố định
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

  return (
    <View style={styles.row}>
      {[0, 1, 2].map((slotIdx) => {
        const item = validShowcase[slotIdx];
        if (!item) {
          return (
            <TouchableOpacity
              key={`empty-${slotIdx}`}
              style={[styles.emptySlot, { borderColor: c.outlineVariant, backgroundColor: c.background }]}
              onPress={onPressViewAll}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Ô trưng bày trống số ${slotIdx + 1}. Nhấn để chọn huy chương`}
            >
              <MaterialCommunityIcons name="plus-circle-outline" size={22} color={c.onSurfaceVariant} />
              <Text
                variant="labelSmall"
                numberOfLines={2}
                style={{ color: c.onSurfaceVariant, textAlign: 'center', marginTop: 4 }}
              >
                Ghim huy chương
              </Text>
            </TouchableOpacity>
          );
        }

        return (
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
        );
      })}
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
    justifyContent: 'center',
    minHeight: 88,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  emptySlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 88,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
