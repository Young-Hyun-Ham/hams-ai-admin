import apiClient from '../apiClient';

import { NxApis, NxApisRes } from '@/lib/types/nxApis';
import { FilterState } from '@/lib/types/intent';

const API_PREFIX_LANG = '/api-defns';

const getNxApisManagement = async (params: FilterState): Promise<NxApis[]> => {
  const requestParams = new URLSearchParams();
  if (params.pageTitle && params.pageTitle !== 'all') {
    requestParams.set('pgm_nr', params.pageTitle);
  }
  if (params.search) requestParams.set('search_term', params.search);
  if (params.page != undefined && params.pageSize != undefined) {
    const skip: number = params.page * params.pageSize;
    requestParams.set('skip', skip.toString());
    requestParams.set('limit', params.pageSize.toString());
  }
  if (params.module.length > 0) {
    requestParams.set('hiera_id', params.module);
  }
  const res = await apiClient.get<NxApisRes[]>(API_PREFIX_LANG, {
    params: requestParams,
  });
  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item) => ({
    id: item.api_defn_id,
    endPoint: item.api_endpt_addrs,
    intentId: item.api_intt_id,
    intentTil: item.intt_ti_cntn,
    buttonId: item.api_meth_but_id,
    description: item.api_des,
    buttonName: item.api_meth_but_nm,
    uiID: item.api_pgm_nr,
    uiName: item.api_pgm_nm,
    dto: item.api_dto_nm,
    dtoId: item.api_dto_id,
    useYn: item.use_yn,
    totalRows: item.total_rows,
  }));
};

const createIntent = async (request: NxApis[]): Promise<void> => {
  let nx_apis: any = [];
  request.forEach((item) => {
    const api = {
      api_defn_id: item.id,
      api_des: item.description,
      api_endpt_addrs: item.endPoint,
      api_meth_but_id: item.buttonId,
      api_meth_but_nm: item.buttonName,
      api_pgm_nm: item.uiName,
      api_pgm_nr: item.uiID,
    };
    nx_apis = [...nx_apis, api];
  });

  return apiClient.post(API_PREFIX_LANG + '/intent', nx_apis);
};

export const nxApiService = {
  getNxApisManagement,
  createIntent,
};
