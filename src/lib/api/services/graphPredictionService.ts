import { GraphPredictionRequest } from '@/lib/types/graph';
import { streamPrediction, StreamResponse } from '../server-sse-client';

const API_PREFIX = '/chat-retrieval';

/**
 * Stream graph prediction from the backend using Server-Sent Events (SSE).
 *
 * @param data Request payload containing tenant, stage, conversation, and question info
 * @param signal AbortSignal to cancel the SSE stream
 * @returns AsyncGenerator that yields StreamResponse chunks
 */
const streamGraphPrediction = (
  data: GraphPredictionRequest,
  signal?: AbortSignal,
): AsyncGenerator<StreamResponse, void, unknown> => {
  return streamPrediction(data, {
    baseUrl: '',
    path: `/api/v1${API_PREFIX}/graph/prediction`,
    signal,
  });
};

export const graphPredictionService = {
  streamGraphPrediction,
};
