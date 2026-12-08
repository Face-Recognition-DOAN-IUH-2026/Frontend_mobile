import api from './client';
import {
  AIChatResponse,
  AIConfirmResponse,
  AIBookRecommendationResponse,
  AIToolSummary,
  AIRagDocument,
} from '../types/ai';

export const aiApi = {
  async getTools(): Promise<AIToolSummary[]> {
    const { data } = await api.get('/ai/tools');
    return data || [];
  },

  async getRagDocuments(): Promise<AIRagDocument[]> {
    const { data } = await api.get('/ai/rag/documents');
    return data?.data || [];
  },

  async uploadRagDocument(formData: FormData): Promise<{ success: boolean; data: AIRagDocument }> {
    const { data } = await api.post('/ai/rag/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  async uploadRagText(
    title: string,
    text: string,
    audience: 'public' | 'staff_only' = 'public',
  ): Promise<{ success: boolean; data: AIRagDocument }> {
    const { data } = await api.post('/ai/rag/upload', {
      title,
      text,
      audience,
    });
    return data;
  },

  async deleteRagDocument(source: string): Promise<{ success: boolean; message: string }> {
    const { data } = await api.delete(`/ai/rag/documents/${encodeURIComponent(source)}`);
    return data;
  },
  async chat(message: string, sessionId?: string, role?: string, patronId?: string): Promise<AIChatResponse> {
    const endpoint = role === 'admin' ? '/ai/admin/chat'
                   : role === 'staff' ? '/ai/staff/chat'
                   : '/ai/patrons/chat';
    const body: Record<string, any> = { message };
    if (sessionId) body.sessionId = sessionId;
    if (patronId && role !== 'patron') body.patronId = patronId;
    const { data } = await api.post(endpoint, body);
    return data;
  },

  async confirm(_sessionId: string, _action: 'approve' | 'reject', _role?: string): Promise<AIConfirmResponse> {
    // The current backend intentionally exposes read-only AI tools.
    throw new Error('AI hiện chỉ hỗ trợ tra cứu. Vui lòng thực hiện thao tác trực tiếp trên ứng dụng.');
  },

  async getBookRecommendations(studentCode: string): Promise<AIBookRecommendationResponse> {
    const { data } = await api.get(`/ai/recommendations/patron/${studentCode}`);
    return data;
  },
};
