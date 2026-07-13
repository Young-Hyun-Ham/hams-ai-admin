import apiClient from '../apiClient';

import {
  ModuleMenuTreeItemProps,
  BpmnFlowRes,
  BpmnFlowReq,
  ComboOptions,
} from '@/lib/types/bpmn';

const API_PREFIX_BPMN = '/bpmn';

const getMenuTree = async (): Promise<ModuleMenuTreeItemProps[]> => {
  return apiClient.get(API_PREFIX_BPMN + '/menus');
};

const getBpmnFlow = async (id: string): Promise<string> => {
  return apiClient.get(API_PREFIX_BPMN + '/' + id);
};

const getBpmnComboData = async (): Promise<ComboOptions> => {
  return apiClient.get(API_PREFIX_BPMN + '/status');
};

const setBpmnFlow = async (data: BpmnFlowReq): Promise<string> => {
  return apiClient.post(API_PREFIX_BPMN, data);
};

export const bpmnService = {
  getMenuTree: getMenuTree,
  getBpmnFlow: getBpmnFlow,
  setBpmnFlow: setBpmnFlow,
  getBpmnComboData: getBpmnComboData,
};
