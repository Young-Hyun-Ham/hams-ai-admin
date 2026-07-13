import apiClient from '../apiClient';

import {
  ApiAnalysisReq,
  ApiAnalysisRes,
  SearchQueryItem,
} from '@/lib/types/apiAgent';

const API_PREFIX_API_ANALYSIS = '/analysis-logs';

const getAnalysisLogs = async (
  params: SearchQueryItem,
): Promise<ApiAnalysisRes> => {
  const requestParams = new URLSearchParams({});
  requestParams.set('page', params.page.toString());
  requestParams.set('page_size', params.page_size.toString());

  if (params.status && params.status !== 'all')
    requestParams.set('status', params.status);
  if (params.stream && params.stream !== 'all')
    requestParams.set('stream', params.stream);
  if (params.module && params.module !== 'all')
    requestParams.set('module', params.module);
  if (params.search_param)
    requestParams.set('search_param', params.search_param);

  return apiClient.get(API_PREFIX_API_ANALYSIS, {
    params: requestParams,
  });
};

const updateAnalysisLogs = async (data: ApiAnalysisReq[]): Promise<void> => {
  return apiClient.put(API_PREFIX_API_ANALYSIS, data);
};

export const apiAnalysisService = {
  getAnalysisLogs: getAnalysisLogs,
  updateAnalysisLogs: updateAnalysisLogs,
};
