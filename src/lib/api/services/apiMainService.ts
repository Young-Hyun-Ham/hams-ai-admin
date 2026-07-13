import apiClient from '../apiClient';

import {
  SchemaResponseListApi,
  ApiMainApiInfo,
  ApiMainDtoInfo,
  ApiMainDtoLst,
} from '@/lib/types/apiMain';
import { ApiDetailResponse } from '@/lib/types/apiAgent';

const API_PREFIX_UI = '/api_main';

const cleanParam = (val: string | undefined | null) => {
  if (val === 'all' || val === '' || val === null || val === undefined) {
    return undefined;
  }
  return val;
};

const getApiInfo = async (api_id: string): Promise<ApiMainApiInfo> => {
  const requestParams = {
    api_id: cleanParam(api_id),
  };

  return apiClient.get(`${API_PREFIX_UI}/api_info`, {
    params: requestParams,
  });
};

const getDtoInfo = async (
  api_id: string | undefined,
  prmt_id: string,
): Promise<ApiMainDtoInfo> => {
  const requestParams = {
    api_id: cleanParam(api_id),
    prmt_id: cleanParam(prmt_id),
  };

  return apiClient.get(`${API_PREFIX_UI}/dto_info`, {
    params: requestParams,
  });
};

const getListApi = async (
  program_id: string,
): Promise<SchemaResponseListApi> => {
  const requestParams = new URLSearchParams({});
  requestParams.set('pgm', program_id);
  const res = await apiClient.get<SchemaResponseListApi>(
    API_PREFIX_UI + '/api_lst',
    {
      params: requestParams,
    },
  );
  const data: SchemaResponseListApi = res as any;
  return data;
};

const upsertDtoOvrd = async (data: ApiMainDtoLst[]): Promise<void> => {
  return apiClient.post(`${API_PREFIX_UI}/upsert`, data);
};

const getApiDetails = async (
  api_ids: string[],
): Promise<ApiDetailResponse[]> => {
  return apiClient.post(`${API_PREFIX_UI}/api-details`, {
    api_ids,
  });
};

export interface PrmtSetSaveItem {
  prmt_set_id?: string;
  prmt_set_nm: string;
  prmt_set_des?: string;
}

const upsertPrmtSet = async (
  api_defn_id: string,
  items: PrmtSetSaveItem[],
): Promise<void> => {
  return apiClient.post(`${API_PREFIX_UI}/prmt_set/save`, {
    api_defn_id,
    items,
  });
};

export const apiMainService = {
  getApiInfo,
  getDtoInfo,
  getListApi,
  upsertDtoOvrd,
  getApiDetails,
  upsertPrmtSet,
};
