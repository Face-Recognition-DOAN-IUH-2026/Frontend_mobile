import apiClient from './client';
import { AchievementDetailResponse, AchievementOverviewResponse } from '../types/achievement';

export const achievementApi = {
  getOverview: async (): Promise<AchievementOverviewResponse> => {
    const { data } = await apiClient.get<AchievementOverviewResponse>('/achievements/me');
    return data;
  },

  getDetail: async (code: string): Promise<AchievementDetailResponse> => {
    const { data } = await apiClient.get<AchievementDetailResponse>(`/achievements/me/detail/${encodeURIComponent(code)}`);
    return data;
  },

  getHistory: async (cursor?: string, limit = 20) => {
    const { data } = await apiClient.get('/achievements/me/history', {
      params: { ...(cursor ? { cursor } : {}), limit },
    });
    return data;
  },

  acknowledge: async (notificationIds: string[]) => {
    const { data } = await apiClient.post('/achievements/acknowledge', { notificationIds });
    return data;
  },

  updateShowcase: async (codes: string[]): Promise<{ showcase: string[] }> => {
    const { data } = await apiClient.put<{ showcase: string[] }>('/achievements/me/showcase', { codes });
    return data;
  },

  logReadingSession: async (payload: {
    bookId?: string;
    startedAt?: string;
    durationSec: number;
    source?: string;
  }) => {
    const { data } = await apiClient.post('/achievements/reading-sessions', payload);
    return data;
  },
};
