import apiClient from '../apiClient';

import {
  SearchRouterRow,
  RouterRowResponse,
  ApiDetailResponse,
} from '@/lib/types/apiAgent';
import { CheckIntentResponse } from '@/lib/types/routerBuilder';

const API_PREFIX_ROUTER = '/routers';
const API_PREFIX_ROUTER_BUILDER = '/router';

const getNxApiRouters = async (
  params: SearchRouterRow,
): Promise<RouterRowResponse> => {
  const requestParams = new URLSearchParams();

  if (params.routerId && params.routerId !== 'all')
    requestParams.set('router_id', params.routerId);
  if (params.module && params.module !== 'all')
    requestParams.set('module', params.module);
  if (params.routerName && params.routerName !== 'all')
    requestParams.set('router_name', params.routerName);

  if (params.page !== undefined && params.pageSize !== undefined) {
    requestParams.set('page', params.page.toString());
    requestParams.set('page_size', params.pageSize.toString());
  }

  return await apiClient.get(API_PREFIX_ROUTER, {
    params: requestParams,
  });
};

const getApiDetails = async (
  apiIds: string[],
): Promise<ApiDetailResponse[]> => {
  return await apiClient.post('/api_main/api-details', {
    api_ids: apiIds,
  });
};

const checkIntentUsed = async (
  intent_id: string,
): Promise<CheckIntentResponse> => {
  return await apiClient.get(`${API_PREFIX_ROUTER_BUILDER}/check-intent`, {
    params: { intent_id },
  });
};

export const nxApiRouterService = {
  getNxApiRouters,
  getApiDetails,
  checkIntentUsed,
};
