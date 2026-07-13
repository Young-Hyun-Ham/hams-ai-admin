import apiClient from '../apiClient';

import { AgentListResponse, AgentMappingRequest } from '@/lib/types/agent';

const API_PREFIX_AGENT = '/agent';

const getAgentList = async (): Promise<AgentListResponse> => {
  return apiClient.get(`${API_PREFIX_AGENT}`);
};

const upsertAgentMapping = async (data: AgentMappingRequest): Promise<void> => {
  return apiClient.post(`${API_PREFIX_AGENT}`, data);
};

export const agentService = {
  getAgentList,
  upsertAgentMapping,
};
