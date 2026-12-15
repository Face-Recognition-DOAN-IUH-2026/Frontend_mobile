import { ImageSourcePropType } from 'react-native';
import { AchievementItem, AchievementOverviewResponse, AchievementTier } from '../../types/achievement';
import { AVATAR_FRAME_ASSETS } from './assetRegistry';

export const TIER_PRIORITY: AchievementTier[] = ['diamond', 'gold', 'silver', 'bronze'];

export interface AchievementTierTheme {
  tier: AchievementTier | null;
  label: string;
  shortLabel: string;
  borderColor: string;
  surfaceTint: string;
  badgeTextColor: string;
  showCrown: boolean;
  iconName: 'shield-outline' | 'medal' | 'crown' | 'diamond-stone';
  frameAsset: ImageSourcePropType | null;
}

const DEFAULT_TIER_THEME: AchievementTierTheme = {
  tier: null,
  label: 'Chưa có hạng',
  shortLabel: 'Thành viên',
  borderColor: '#94A3B8',
  surfaceTint: 'rgba(148, 163, 184, 0.12)',
  badgeTextColor: '#E2E8F0',
  showCrown: false,
  iconName: 'shield-outline',
  frameAsset: null,
};

const TIER_THEMES: Record<AchievementTier, AchievementTierTheme> = {
  bronze: {
    tier: 'bronze',
    label: 'Hạng Đồng',
    shortLabel: 'Đồng',
    borderColor: '#B45309',
    surfaceTint: 'rgba(180, 83, 9, 0.16)',
    badgeTextColor: '#FDE68A',
    showCrown: false,
    iconName: 'medal',
    frameAsset: AVATAR_FRAME_ASSETS.bronze,
  },
  silver: {
    tier: 'silver',
    label: 'Hạng Bạc',
    shortLabel: 'Bạc',
    borderColor: '#94A3B8',
    surfaceTint: 'rgba(148, 163, 184, 0.22)',
    badgeTextColor: '#F1F5F9',
    showCrown: false,
    iconName: 'medal',
    frameAsset: AVATAR_FRAME_ASSETS.silver,
  },
  gold: {
    tier: 'gold',
    label: 'Hạng Vàng',
    shortLabel: 'Vàng',
    borderColor: '#FACC15',
    surfaceTint: 'rgba(250, 204, 21, 0.20)',
    badgeTextColor: '#FEF08A',
    showCrown: true,
    iconName: 'crown',
    frameAsset: AVATAR_FRAME_ASSETS.gold,
  },
  diamond: {
    tier: 'diamond',
    label: 'Hạng Kim Cương',
    shortLabel: 'Kim Cương',
    borderColor: '#38BDF8',
    surfaceTint: 'rgba(56, 189, 248, 0.22)',
    badgeTextColor: '#BAE6FD',
    showCrown: true,
    iconName: 'diamond-stone',
    frameAsset: AVATAR_FRAME_ASSETS.diamond,
  },
};

/**
 * Xác định hạng cao nhất độc giả đã đạt từ dữ liệu API Overview.
 * Thứ tự ưu tiên: diamond > gold > silver > bronze > null.
 */
export function resolveHighestTier(
  overview?: Pick<AchievementOverviewResponse, 'items'> | null,
): AchievementTier | null {
  if (!overview?.items?.length) return null;
  const unlockedTiers = new Set(
    overview.items
      .map((item) => item.currentTier)
      .filter((t): t is AchievementTier => Boolean(t)),
  );
  for (const tier of TIER_PRIORITY) {
    if (unlockedTiers.has(tier)) return tier;
  }
  return null;
}

export function getTierTheme(tier?: AchievementTier | null): AchievementTierTheme {
  if (!tier) return DEFAULT_TIER_THEME;
  return TIER_THEMES[tier] || DEFAULT_TIER_THEME;
}

export function getTierLabel(tier?: AchievementTier | null): string {
  return getTierTheme(tier).label;
}

export function getTierColor(tier?: AchievementTier | null): string {
  return getTierTheme(tier).borderColor;
}

export function getTierIcon(tier?: AchievementTier | null): AchievementTierTheme['iconName'] {
  return getTierTheme(tier).iconName;
}

/**
 * Chọn huy chương hiển thị ở HomeAchievementCard (Mode B):
 * 1. Huy chương nổi bật từ hệ thống
 * 2. Huy chương đang trong quá trình hoàn thành có tiến độ cao nhất
 * 3. Huy chương đầu tiên hợp lệ
 */
export function selectHomeDisplayBadge(overview?: AchievementOverviewResponse | null): AchievementItem | null {
  if (!overview?.items?.length) return null;
  const featuredCode = overview.featuredAchievement?.code;
  if (featuredCode) {
    const match = overview.items.find((i) => i.code === featuredCode);
    if (match) return match;
  }
  const inProgress = [...overview.items]
    .filter((i) => i.currentValue > 0 && i.currentValue < i.targetValue)
    .sort((a, b) => b.progressPct - a.progressPct)[0];
  if (inProgress) return inProgress;
  return overview.items[0] || null;
}
