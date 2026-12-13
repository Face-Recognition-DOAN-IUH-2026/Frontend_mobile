export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  toolResults?: AIToolResult[];
  requiresConfirmation?: boolean;
  pendingAction?: AIPendingAction;
  timestamp: Date;
}

export interface AIToolResult {
  name: string;
  result: { success: boolean; data?: any; error?: string };
}

export interface AIToolSummary {
  name: string;
  description: string;
}

export interface AIRagDocument {
  source: string;
  docTitle: string;
  audience: 'public' | 'staff_only';
  chunksCount: number;
  uploadedAt?: string;
  fileSize?: string;
  roles?: string;
}

export interface AIPendingAction {
  action: string;
  description: string;
  params: Record<string, any>;
}

export interface AIChatResponse {
  response: string;
  sessionId: string;
  toolResults?: AIToolResult[];
  requiresConfirmation?: boolean;
  pendingAction?: AIPendingAction;
  userRole?: string;
}

export interface AIConfirmResponse {
  success: boolean;
  message?: string;
}

export type RecommendationSlotType = 'personalized' | 'cohort' | 'trending' | 'explore';
export type RecommendationEventType =
  | 'impression'
  | 'view'
  | 'dwell'
  | 'click'
  | 'waitlist'
  | 'like'
  | 'dismiss'
  | 'borrow';

export interface AIBookRecommendation {
  book_id: string;
  isbn: string;
  title: string;
  author: string;
  cover_url: string;
  category: string;
  reason: string;
  relevance_score: number;
  slot_type?: RecommendationSlotType;
  tags?: string[];
}

export interface AIBookRecommendationResponse {
  patron_id: string;
  patron_name: string;
  recommendations: AIBookRecommendation[];
  generated_at: string;
  model: string;
  total_candidates?: number;
  has_more?: boolean;
}
