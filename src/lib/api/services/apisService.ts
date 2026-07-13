import apiClient from '../apiClient';

import {
  ApiManagementsRes,
  SearchForm,
  DataListResponse,
} from '@/lib/types/apis';

const API_PREFIX_APIS = '/api-management';

const getListApis = async (params: SearchForm): Promise<ApiManagementsRes> => {
  const requestParams = new URLSearchParams();
  if (params.date) requestParams.set('call_start_dt', params.date);
  if (params.apiEndpoint?.trim())
    requestParams.set('api_item_cd', params.apiEndpoint.trim());
  if (params.httpStatus !== 'all')
    requestParams.set('http_sts_cd', params.httpStatus);
  if (params.execStatus !== 'all')
    requestParams.set('exec_sts_cd', params.execStatus);
  if (params.page != undefined && params.pageSize != undefined) {
    const skip: number = params.page * params.pageSize;
    requestParams.set('skip', skip.toString());
    requestParams.set('limit', params.pageSize.toString());
  }

  return apiClient.get(API_PREFIX_APIS, {
    params: requestParams,
  });
};

const getApiInterfaceInfo = async (
  http_sts: string,
  api_item: string,
  dt_from: string,
  dt_to: string,
  skip: number,
  limit: number,
): Promise<DataListResponse> => {
  const cleanParam = (val: string | undefined | null) => {
    if (val === 'all' || val === '' || val === null || val === undefined) {
      return undefined;
    }
    return val;
  };

  const requestParams = {
    http_sts: cleanParam(http_sts),
    api_item: cleanParam(api_item),
    dt_from: cleanParam(dt_from),
    dt_to: cleanParam(dt_to),
    skip: skip,
    limit: limit,
  };

  return apiClient.get(`${API_PREFIX_APIS}/get-hst`, {
    params: requestParams,
  });
};

export const apisService = {
  getListApis,
  getApiInterfaceInfo,
};
