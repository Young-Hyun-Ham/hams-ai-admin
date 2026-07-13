import apiClient from '../apiClient';

import { EvaluationListResponse, Evaluation } from '@/lib/types/evaluation';

const API_PREFIX_FORMAT = '/evaluations';

const getEvaluationList = async (
  _start: Date | null,
  _end: Date | null,
  flow: string | null,
  min_overall_score: number | null,
  skip: number | null,
  limit: number | null,
): Promise<EvaluationListResponse> => {
  const start = _start?.toISOString().split('T')[0];
  const end = _end?.toISOString().split('T')[0];
  const requestParams = {
    start,
    end,
    flow,
    min_overall_score,
    skip,
    limit,
  };
  return apiClient.get(`${API_PREFIX_FORMAT}`, { params: requestParams });
};

const getEvaluationDetail = async (
  eval_exec_id: string,
): Promise<Evaluation> => {
  return apiClient.get(`${API_PREFIX_FORMAT}/${eval_exec_id}`);
};

export const evaluationService = {
  getEvaluationList,
  getEvaluationDetail,
};
