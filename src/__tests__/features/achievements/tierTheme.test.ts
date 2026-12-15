import {
  getTierColor,
  getTierIcon,
  getTierLabel,
  getTierTheme,
  resolveHighestTier,
  selectHomeDisplayBadge,
} from '../../../features/achievements/tierTheme';
import { AchievementItem, AchievementOverviewResponse } from '../../../types/achievement';

const makeItem = (overrides: Partial<AchievementItem>): AchievementItem => ({
  code: 'ON_TIME_MASTER',
  group: 'HABIT',
  name: 'Bậc Thầy Đúng Hạn',
  description: 'Test',
  tiers: [{ tier: 'bronze', target: 5 }],
  isSeasonal: false,
  seasonConfig: null,
  currentTier: null,
  currentValue: 0,
  targetValue: 5,
  progressPct: 0,
  status: 'LOCKED',
  streakCount: 0,
  bestStreak: 0,
  isShowcased: false,
  showcaseOrder: null,
  nudgeScore: 50,
  assets: { icon2d: '', model3d: '', unlockLottie: '' },
  ...overrides,
});

describe('tierTheme & HomeAchievement selection', () => {
  it('resolves highest tier in priority diamond > gold > silver > bronze > null', () => {
    expect(resolveHighestTier(null)).toBeNull();
    expect(resolveHighestTier({ items: [makeItem({ currentTier: null })] })).toBeNull();
    expect(resolveHighestTier({ items: [makeItem({ currentTier: 'bronze' })] })).toBe('bronze');
    expect(
      resolveHighestTier({
        items: [makeItem({ currentTier: 'bronze' }), makeItem({ code: 'GENRE_EXPLORER', currentTier: 'silver' })],
      }),
    ).toBe('silver');
    expect(
      resolveHighestTier({
        items: [makeItem({ currentTier: 'silver' }), makeItem({ code: 'EXAM_WARRIOR', currentTier: 'gold' })],
      }),
    ).toBe('gold');
    expect(
      resolveHighestTier({
        items: [makeItem({ currentTier: 'gold' }), makeItem({ code: 'TRUST_GUARDIAN', currentTier: 'diamond' })],
      }),
    ).toBe('diamond');
  });

  it('returns safe default fallback theme when tier is null', () => {
    const t = getTierTheme(null);
    expect(t.tier).toBeNull();
    expect(t.label).toBe('Chưa có hạng');
    expect(t.frameAsset).toBeNull();
    expect(getTierLabel('gold')).toBe('Hạng Vàng');
    expect(getTierColor('diamond')).toBe('#38BDF8');
    expect(getTierIcon('gold')).toBe('crown');
  });

  it('selects featured badge for HomeAchievementCard', () => {
    const overview: AchievementOverviewResponse = {
      summary: { total: 6, unlocked: 1, inProgress: 1, atRisk: 0, totalTierUnlocks: 1 },
      trustSummary: {
        trust_score: 85,
        trust_level: 'good',
        trust_label: 'Uy tín Tốt',
        overdue_borrows: 0,
        due_soon_borrows: 0,
      },
      featuredAchievement: {
        code: 'GENRE_EXPLORER',
        name: 'Nhà Khám Phá',
        progress: 50,
        status: 'IN_PROGRESS',
        nudgeScore: 78,
        currentTier: null,
      },
      recommendedAction: {
        type: 'CONTINUE_FEATURED_ACHIEVEMENT',
        priority: 'NORMAL',
        message: 'Tiếp tục khám phá!',
        achievementCode: 'GENRE_EXPLORER',
      },
      newlyUnlocked: [],
      showcase: [],
      items: [
        makeItem({ code: 'ON_TIME_MASTER', currentValue: 0 }),
        makeItem({ code: 'GENRE_EXPLORER', name: 'Nhà Khám Phá', currentValue: 1, targetValue: 2, progressPct: 50 }),
      ],
      definitionVersion: 1,
      timestamp: new Date().toISOString(),
    };

    const selected = selectHomeDisplayBadge(overview);
    expect(selected?.code).toBe('GENRE_EXPLORER');
  });
});
