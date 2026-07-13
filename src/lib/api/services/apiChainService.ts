import { streamPrediction } from '../server-sse-client';

import {
  ExecuteByStepRequest,
  ExecuteByStepResponse,
} from '@/lib/types/routerBuilder';

const API_PREFIX_API_CHAIN = '/api-chain';

/**
 * router execution step by step using SSE stream
 * @param payload ExecuteByStepRequest
 * @returns AsyncGenerator<ExecuteByStepResponse>
 */
const executeRouterByStep = async function* (
  payload: ExecuteByStepRequest,
): AsyncGenerator<ExecuteByStepResponse, void, unknown> {
  const stream = streamPrediction(payload as any, {
    baseUrl: '',
    path: `/api/v1${API_PREFIX_API_CHAIN}/execute-by-step`,
  });

  for await (const chunk of stream) {
    if (chunk.data) {
      try {
        const data = JSON.parse(chunk.data) as ExecuteByStepResponse;
        yield data;
      } catch (e) {
        console.error('Error parsing SSE chunk:', e, chunk.data);
      }
    }
  }
};

export const apiChainService = {
  executeRouterByStep: executeRouterByStep,
};
