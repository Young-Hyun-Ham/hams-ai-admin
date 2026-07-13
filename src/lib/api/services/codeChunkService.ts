import apiClient from '../apiClient';

import { CodeChunkList, SearchOptions } from '@/lib/types/codeChunk';

const API_PREFIX_CODE_CHUNK = 'code/chunks';

const getCodeChunkList = async (
  code_type: string | null = null,
  code_value: string | null,
  table: string | null,
  category: string | null,
  search_term: string | null,
  status: string | null,
  skip: number | null,
  limit: number | null,
): Promise<CodeChunkList> => {
  const requestParams = {
    code_type,
    code_value,
    table,
    category,
    search_term,
    status,
    skip,
    limit,
  };
  return apiClient.get(`${API_PREFIX_CODE_CHUNK}`, { params: requestParams });
};

const getSearchOptions = async (ctgy_nm: string): Promise<SearchOptions> => {
  return apiClient.get(`${API_PREFIX_CODE_CHUNK}/${ctgy_nm}`);
};

export const codeChunkService = {
  getCodeChunkList,
  getSearchOptions,
};
