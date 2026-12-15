export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'diamond';

export type AchievementStatus =
  | 'LOCKED'
  | 'IN_PROGRESS'
  | 'UNLOCKED'
  | 'ACTIVE'
  | 'AT_RISK'
  | 'PAUSED'
  | 'RECOVERED'
  | 'EXPIRED';

export interface AchievementTierDef {
  tier: AchievementTier;
  target: number;
}

export interface AchievementItem {
  code: string;
  group: string;
  name: string;
  description: string;
  tiers: AchievementTierDef[];
  isSeasonal: boolean;
  seasonConfig: { seasonId: string; startDate: string; endDate: string } | null;
  currentTier: AchievementTier | null;
  currentValue: number;
  targetValue: number;
  progressPct: number;
  status: AchievementStatus;
  streakCount: number;
  bestStreak: number;
  isShowcased: boolean;
  showcaseOrder: number | null;
  nudgeScore: number;
  assets: {
    icon2d: string;
    model3d: string;
    unlockLottie: string;
  };
}

export interface RecommendedAction {
  type: 'RETURN_OVERDUE' | 'RETURN_DUE_SOON' | 'PROTECT_TRUST' | 'CONTINUE_FEATURED_ACHIEVEMENT';
  priority: 'HIGH' | 'MEDIUM' | 'NORMAL';
  message: string;
  achievementCode?: string;
}

export interface NewlyUnlockedNotification {
  notificationId: string;
  code: string;
  tier: AchievementTier;
  type: string;
  createdAt: string;
  assets: {
    icon2d: string;
    model3d: string;
    unlockLottie: string;
  };
}

export interface AchievementOverviewResponse {
  summary: {
    total: number;
    unlocked: number;
    inProgress: number;
    atRisk: number;
    totalTierUnlocks: number;
  };
  trustSummary: {
    trust_score: number;
    trust_level: 'good' | 'warning' | 'restricted';
    trust_label: string;
    overdue_borrows: number;
    due_soon_borrows: number;
  };
  featuredAchievement: {
    code: string;
    name: string;
    progress: number;
    status: AchievementStatus;
    nudgeScore: number;
    currentTier: AchievementTier | null;
  } | null;
  recommendedAction: RecommendedAction;
  newlyUnlocked: NewlyUnlockedNotification[];
  showcase: AchievementItem[];
  items: AchievementItem[];
  definitionVersion: number;
  timestamp: string;
}

export interface AchievementDetailResponse {
  code: string;
  group: string;
  name: string;
  description: string;
  tiers: AchievementTierDef[];
  isSeasonal: boolean;
  seasonConfig: { seasonId: string; startDate: string; endDate: string } | null;
  definitionVersion: number;
  currentTier: AchievementTier | null;
  currentValue: number;
  targetValue: number;
  status: AchievementStatus;
  streakCount: number;
  bestStreak: number;
  isShowcased?: boolean;
  showcaseOrder?: number | null;
  lastQualifiedAt: string | null;
  unlockedAt: string | null;
  riskSince: string | null;
  recoveredAt: string | null;
  progressDetails?: {
    completedGenres?: string[];
    completedBooks?: Array<{ id: string; title: string; categories: string | null }>;
    completedDates?: string[];
  };
  unlockHistory: Array<{
    id: string;
    tier: AchievementTier;
    seasonId: string;
    unlockedAt: string;
  }>;
  recentEvents: Array<{
    id: string;
    eventType: string;
    deltaValue: number;
    createdAt: string;
  }>;
  assets: {
    icon2d: string;
    model3d: string;
    unlockLottie: string;
  };
}
