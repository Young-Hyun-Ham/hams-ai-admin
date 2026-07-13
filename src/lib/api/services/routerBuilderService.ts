import apiClient from '../apiClient';

import {
  BERouterResponse,
  RouterDetailResponse,
  SaveDeployRouterPayload,
} from '@/lib/types/routerBuilder';

const API_PREFIX_ROUTER = '/router';

const getRouterBuilderDetail = async (
  routerId: string,
): Promise<RouterDetailResponse> => {
  const router: BERouterResponse = await apiClient.get(
    API_PREFIX_ROUTER + `/${routerId}`,
  );
  return {
    id: router.router_id,
    intentId: router.intent_id,
    routerName: router.router_name || '',
    routerDescription: router.router_desc || '',
    stream_code: router.stream_code || '',
    biz_cls_cd: router.biz_cls_cd || '',
    dtl_cls_cd: router.dtl_cls_cd || '',
    nodes: JSON.parse(router.flow_design)?.nodes || [],
    edges: JSON.parse(router.flow_design)?.edges || [],
    steps: router.steps || [],
    nodeConfigs: JSON.parse(router.flow_design)?.nodeConfigs || [],
    intentList: router.intentList || [],
    status: 'Deployed',
  };
};

export const saveRouter = async (
  payload: SaveDeployRouterPayload,
): Promise<any> => {
  const flow_design_str = JSON.stringify(payload.flow_design);
  payload.flow_design = flow_design_str;
  return apiClient.post(API_PREFIX_ROUTER, payload);
};

export const deployRouter = async (
  payload: SaveDeployRouterPayload,
): Promise<any> => {
  return apiClient.post(API_PREFIX_ROUTER + `/deploy`, payload);
};

export const routerBuilderService = {
  getRouterBuilderDetail: getRouterBuilderDetail,
  saveRouter: saveRouter,
  deployRouter: deployRouter,
};
