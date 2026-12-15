import { ImageSourcePropType } from 'react-native';
import { AchievementStatus, AchievementTier } from '../../types/achievement';

export const BADGE_ASSETS: Record<string, Record<AchievementTier, ImageSourcePropType>> = {
  ON_TIME_MASTER: {
    bronze: require('../../../assets/achievements/badges/on_time_master/bronze.png'),
    silver: require('../../../assets/achievements/badges/on_time_master/silver.png'),
    gold: require('../../../assets/achievements/badges/on_time_master/gold.png'),
    diamond: require('../../../assets/achievements/badges/on_time_master/diamond.png'),
  },
  KNOWLEDGE_BOOKWORM: {
    bronze: require('../../../assets/achievements/badges/knowledge_bookworm/bronze.png'),
    silver: require('../../../assets/achievements/badges/knowledge_bookworm/silver.png'),
    gold: require('../../../assets/achievements/badges/knowledge_bookworm/gold.png'),
    diamond: require('../../../assets/achievements/badges/knowledge_bookworm/diamond.png'),
  },
  GENRE_EXPLORER: {
    bronze: require('../../../assets/achievements/badges/genre_explorer/bronze.png'),
    silver: require('../../../assets/achievements/badges/genre_explorer/silver.png'),
    gold: require('../../../assets/achievements/badges/genre_explorer/gold.png'),
    diamond: require('../../../assets/achievements/badges/genre_explorer/diamond.png'),
  },
  EXAM_WARRIOR: {
    bronze: require('../../../assets/achievements/badges/exam_warrior/bronze.png'),
    silver: require('../../../assets/achievements/badges/exam_warrior/silver.png'),
    gold: require('../../../assets/achievements/badges/exam_warrior/gold.png'),
    diamond: require('../../../assets/achievements/badges/exam_warrior/diamond.png'),
  },
  TRUST_GUARDIAN: {
    bronze: require('../../../assets/achievements/badges/trust_guardian/bronze.png'),
    silver: require('../../../assets/achievements/badges/trust_guardian/silver.png'),
    gold: require('../../../assets/achievements/badges/trust_guardian/gold.png'),
    diamond: require('../../../assets/achievements/badges/trust_guardian/diamond.png'),
  },
  NIGHT_READER: {
    bronze: require('../../../assets/achievements/badges/night_reader/bronze.png'),
    silver: require('../../../assets/achievements/badges/night_reader/silver.png'),
    gold: require('../../../assets/achievements/badges/night_reader/gold.png'),
    diamond: require('../../../assets/achievements/badges/night_reader/diamond.png'),
  },
};

export const STATE_ASSETS: Partial<Record<AchievementStatus, ImageSourcePropType>> = {
  LOCKED: require('../../../assets/achievements/states/locked.png'),
  UNLOCKED: require('../../../assets/achievements/states/unlocked.png'),
  AT_RISK: require('../../../assets/achievements/states/at_risk.png'),
  PAUSED: require('../../../assets/achievements/states/paused.png'),
};

export const TIER_GEM_ASSETS: Record<AchievementTier, ImageSourcePropType> = {
  bronze: require('../../../assets/achievements/tiers/bronze_gem.png'),
  silver: require('../../../assets/achievements/tiers/silver_gem.png'),
  gold: require('../../../assets/achievements/tiers/gold_gem.png'),
  diamond: require('../../../assets/achievements/tiers/diamond_gem.png'),
};

export const AVATAR_FRAME_ASSETS: Record<AchievementTier, ImageSourcePropType> = {
  bronze: require('../../../assets/achievements/frames/frame_bronze.webp'),
  silver: require('../../../assets/achievements/frames/frame_silver.webp'),
  gold: require('../../../assets/achievements/frames/frame_gold.webp'),
  diamond: require('../../../assets/achievements/frames/frame_diamond.webp'),
};

export const EFFECT_ASSETS = {
  unlockHero: require('../../../assets/achievements/effects/unlock_hero.png'),
  goldRing: require('../../../assets/achievements/effects/gold_ring.png'),
  blueRing: require('../../../assets/achievements/effects/blue_ring.png'),
  sparkles: require('../../../assets/achievements/effects/sparkles_gold_blue.png'),
  brandRibbon: require('../../../assets/achievements/effects/brand_ribbon.png'),
};

export function resolveBadgeImage(code: string, tier: AchievementTier | null): ImageSourcePropType | null {
  const byCode = BADGE_ASSETS[code.toUpperCase()];
  if (!byCode) return null;
  return byCode[tier || 'bronze'];
}
