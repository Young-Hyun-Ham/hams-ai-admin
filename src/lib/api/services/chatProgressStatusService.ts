import {
  AgentResponse,
  NodeMappingResponse,
  NxChatProgMgtRequest,
  ProgressMessageReq,
  StepCodeResponse,
  StepCodeRow,
} from '@/lib/types/chatPrgrSts';
import apiClient from '../apiClient';

const API_PREFIX_CHAT_PRGR_STS = '/chat-progress/agents-flowise';
const API_PREFIX_CHAT_PRGR_NDE_MAPP = '/chat-progress/nodes-agent-flowise';
const API_PREFIX_CHAT_PRGR_STEP_CD = '/chat-progress/chat-prog-msg';
const API_PREFIX_CHAT_PRGR_STEP_MGT = '/chat-progress/manage-chat-prog-msg';
const API_PREFIX_CHAT_PRGR_SYNC_AGT = '/chat-progress/sync-agent-list';
const API_PREFIX_CHAT_PRGR_SYNC_NDE_AGT = '/chat-progress/sync-nodes-of-agent';

export const fetchAgentList = async (
  agtNm: string = '',
): Promise<AgentResponse> => {
  const requestParams = {
    agent_nm: agtNm,
  };
  return apiClient.get(`${API_PREFIX_CHAT_PRGR_STS}`, {
    params: requestParams,
  });
};

export const fetchNodeMappingList = async (
  agtId: string,
): Promise<NodeMappingResponse> => {
  const requestParams = {
    agent_id: agtId,
  };
  return apiClient.get(`${API_PREFIX_CHAT_PRGR_NDE_MAPP}`, {
    params: requestParams,
  });
};

export const fetchStepCodeList = async (
  agtId: string,
): Promise<StepCodeResponse> => {
  const requestParams = {
    agent_id: agtId,
  };
  return apiClient.get(`${API_PREFIX_CHAT_PRGR_STEP_CD}`, {
    params: requestParams,
  });
};

export const manageStepConfiguration = async (
  data: NxChatProgMgtRequest,
): Promise<void> => {
  return apiClient.post(`${API_PREFIX_CHAT_PRGR_STEP_MGT}`, data);
};

export const syncAgentList = async (): Promise<void> => {
  return apiClient.post(`${API_PREFIX_CHAT_PRGR_SYNC_AGT}`);
};

export const syncNodesOfAgent = async (data: string): Promise<void> => {
  return apiClient.post(`${API_PREFIX_CHAT_PRGR_SYNC_NDE_AGT}`, null, {
    params: { agent_flow_id: data },
  });
};
