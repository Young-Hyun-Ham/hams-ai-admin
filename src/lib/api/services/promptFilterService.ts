import apiClient from '../apiClient';
import type {
  PromptGroupTreeItem,
  PromptTemplateItem,
} from '@/lib/types/promptFilter';

const API_PREFIX = '/prompt-groups';

const getPromptGroupTree = async (): Promise<PromptGroupTreeItem[]> => {
  return apiClient.get(`${API_PREFIX}/groups`);
};

const getPromptTemplates = async (
  groupId: string,
): Promise<PromptTemplateItem[]> => {
  return apiClient.get(`${API_PREFIX}/templates`, {
    params: { group_id: groupId },
  });
};

export const promptFilterService = {
  getPromptGroupTree,
  getPromptTemplates,
};
