import apiClient from '../apiClient';

import {
  TagListResponse,
  TagSearchForm,
  RelatedWordResponse,
  TagHistoryListResponse,
  TagCandidateRegisterPayload,
  TagCandidateResponse,
  TagCandidateSearchParams,
} from '@/lib/types/tag';

const API_PREFIX_TAGS = '/tags';

const getListTags = async (params: TagSearchForm): Promise<TagListResponse> => {
  const requestParams = new URLSearchParams();

  if (params.type && params.type !== 'ALL') {
    requestParams.set('type', params.type);
  }

  if (params.tagName?.trim()) {
    requestParams.set('tag_name', params.tagName.trim());
  }

  if (params.page != undefined && params.pageSize != undefined) {
    const skip = params.page * params.pageSize;
    requestParams.set('skip', skip.toString());
    requestParams.set('limit', params.pageSize.toString());
  } else {
    // default fallback
    requestParams.set('skip', '0');
    requestParams.set('limit', '10');
  }

  return apiClient.get(API_PREFIX_TAGS, {
    params: requestParams,
  });
};

const getSynonymsByTagId = async (
  dmnTagId: string,
): Promise<RelatedWordResponse[]> => {
  return await apiClient.get(`${API_PREFIX_TAGS}/synms/${dmnTagId}`);
};

const getTagHistory = async (
  params: URLSearchParams,
): Promise<TagHistoryListResponse> => {
  return apiClient.get(`${API_PREFIX_TAGS}/history`, { params });
};

/** Download tag history as Excel file (blob) */
const exportTagHistoryExcel = async (
  params: URLSearchParams,
): Promise<void> => {
  // apiClient interceptor returns response.data → with responseType 'blob' that IS the Blob
  const data: Blob = await apiClient.get(`${API_PREFIX_TAGS}/history/export`, {
    params,
    responseType: 'blob',
  });

  // Trigger browser download
  const blob = new Blob([data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `tag_history_export_${new Date().toISOString().split('T')[0]}.xlsx`;

  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const getSearchTagCand = async (
  params: TagCandidateSearchParams,
): Promise<TagCandidateResponse> => {
  return await apiClient.get(`${API_PREFIX_TAGS}/cand`, { params });
};

const batchTags = async (payload: any) => {
  const response = await apiClient.post(`${API_PREFIX_TAGS}/batch`, payload);
  return response;
};

const uploadExcelTags = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await apiClient.post(`${API_PREFIX_TAGS}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response;
};

const deleteTagCandidates = async (candIds: string[]): Promise<string> => {
  const requestParams = new URLSearchParams();
  candIds.forEach((id) => requestParams.append('cand_ids', id));

  return await apiClient.delete(`${API_PREFIX_TAGS}/cand`, {
    params: requestParams,
  });
};

const registerTagCandidate = async (
  payload: TagCandidateRegisterPayload,
): Promise<string> => {
  return await apiClient.post(`${API_PREFIX_TAGS}/cand/register`, payload);
};

export const tagService = {
  getListTags,
  getSynonymsByTagId,
  batchTags,
  getTagHistory,
  exportTagHistoryExcel,
  getSearchTagCand,
  deleteTagCandidates,
  registerTagCandidate,
  uploadExcelTags,
};
