import { QueryClient, useQuery } from '@tanstack/react-query';
import { achievementApi } from '../../../api/achievement';
import { useAuth } from '../../../context/AuthContext';
import { AchievementOverviewResponse } from '../../../types/achievement';

export const ACHIEVEMENT_OVERVIEW_QUERY_KEY = ['achievementOverview'] as const;

export function invalidateAchievementOverview(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: ACHIEVEMENT_OVERVIEW_QUERY_KEY });
}

export function useAchievementOverview() {
  const { isAuthenticated, user } = useAuth();
  const isPatron = String(user?.role || '').toLowerCase() === 'patron';

  return useQuery<AchievementOverviewResponse>({
    queryKey: ACHIEVEMENT_OVERVIEW_QUERY_KEY,
    queryFn: achievementApi.getOverview,
    enabled: isAuthenticated && isPatron,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
