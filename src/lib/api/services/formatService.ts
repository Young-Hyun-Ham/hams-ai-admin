import apiClient from '../apiClient';

import { ApiListResponse, FormatMappingRequest } from '@/lib/types/format';

const API_PREFIX_FORMAT = '/formats';

const getFormatList = async (
  type: string | null = null,
  sub_type: string | null,
  search_term: string | null,
  use_yn: string | null,
  skip: number | null,
  limit: number | null,
): Promise<ApiListResponse> => {
  const requestParams = {
    type,
    sub_type,
    search_term,
    use_yn,
    skip,
    limit,
  };
  return apiClient.get(`${API_PREFIX_FORMAT}`, { params: requestParams });
};

const batchFormat = async (payload: FormatMappingRequest) => {
  const response = await apiClient.post(`${API_PREFIX_FORMAT}/batch`, payload);
  return response;
};

export const formatService = {
  getFormatList,
  batchFormat,
};
