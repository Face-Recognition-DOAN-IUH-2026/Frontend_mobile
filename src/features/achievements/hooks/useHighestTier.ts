import { useMemo } from 'react';
import { getTierTheme, resolveHighestTier } from '../tierTheme';
import { useAchievementOverview } from './useAchievementOverview';

export function useHighestTier() {
  const { data: overview, isLoading, isError, refetch } = useAchievementOverview();

  const highestTier = useMemo(() => resolveHighestTier(overview), [overview]);
  const tierTheme = useMemo(() => getTierTheme(highestTier), [highestTier]);

  return {
    overview,
    highestTier,
    tierTheme,
    isLoading,
    isError,
    refetch,
  };
}
