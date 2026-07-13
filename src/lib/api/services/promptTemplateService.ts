// services/promptTemplateService.ts

import apiClient from '../apiClient';
import {
  PromptTemplate,
  PromptTemplateSearchParams,
  PromptTemplateSaveRequest,
  PromptGrpBatchRequest,
  PromptGrpBatchResponse,
} from '@/lib/types/promptTemplate';
import { MenuItem } from '@/app/management/prompt/components/Sidebar';

const API_PREFIX = '/prompt-mgt';

/**
 * Search prompt template by group/sub-group (menu selection).
 */
const searchPromptTemplate = async (
  params: PromptTemplateSearchParams,
): Promise<PromptTemplate | null> => {
  // TODO: Replace with real API call
  return apiClient.get(`${API_PREFIX}/prompt-templates`, { params });
};

/**
 * Create a new prompt template.
 */
const createPromptTemplate = async (
  payload: PromptTemplateSaveRequest,
): Promise<PromptTemplate> => {
  return apiClient.post(`${API_PREFIX}/prompt-templates`, payload);
};

/**
 * Delete a prompt template by ID.
 */
const deletePromptTemplate = async (promptTempId: string): Promise<void> => {
  // TODO: Replace with real API call
  return apiClient.delete(`${API_PREFIX}/prompt-templates/${promptTempId}`);
};

const getMenuData = async (show_all: string = 'N'): Promise<MenuItem[]> => {
  return apiClient.get(`${API_PREFIX}/prompt-grps`, {
    params: { show_all },
  });
};

/**
 * Batch update prompt groups (create, update, delete).
 */
const batchUpdatePromptGrps = async (
  payload: PromptGrpBatchRequest,
): Promise<PromptGrpBatchResponse> => {
  return apiClient.post(`${API_PREFIX}/prompt-grps/batch`, payload);
};

export const promptTemplateService = {
  searchPromptTemplate,
  createPromptTemplate,
  deletePromptTemplate,
  getMenuData,
  batchUpdatePromptGrps,
};
