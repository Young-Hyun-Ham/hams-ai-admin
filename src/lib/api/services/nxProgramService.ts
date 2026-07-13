import apiClient from '../apiClient';

import { NxApis, NxApisRes } from '@/lib/types/nxApis';
import { GetNxProgramsRes } from '@/lib/types/nxPrograms';
import { FilterState } from '@/lib/types/intent';

const API_PREFIX_LANG = '/pgm-defn';

const getNxPgmManagement = async (
  params: FilterState,
): Promise<GetNxProgramsRes> => {
  const requestParams = new URLSearchParams({
    stream_id: params.stream,
  });
  if (params.module && params.module !== 'all')
    requestParams.set('module_id', params.module);
  if (params.pageTitle && params.pageTitle !== 'all')
    requestParams.set('page_title', params.pageTitle);
  if (params.search) requestParams.set('search_term', params.search);
  if (params.page != undefined && params.pageSize != undefined) {
    const skip: number = params.page * params.pageSize;
    requestParams.set('skip', skip.toString());
    requestParams.set('limit', params.pageSize.toString());
  }
  return await apiClient.get(API_PREFIX_LANG, {
    params: requestParams,
  });
};

const createIntent = async (request: NxApis[]): Promise<void> => {
  let nx_apis: any = [];
  request.forEach((item) => {
    const api = {
      api_defn_id: item.id,
      api_des: item.description,
      api_endpt_addrs: item.endPoint,
      api_meth_btn_id: item.buttonId,
      api_meth_btn_nm: item.buttonName,
      api_pgm_nm: item.uiName,
      api_pgm_nr: item.uiID,
    };
    nx_apis = [...nx_apis, api];
  });

  return apiClient.post(API_PREFIX_LANG + '/intent', nx_apis);
};

export const nxProgramService = {
  getNxPgmManagement,
  createIntent,
};
