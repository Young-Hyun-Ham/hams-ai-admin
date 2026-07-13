import apiClient from '../apiClient';

import {
  ApiListResponse,
  PromptHistoryApiItem,
  PromptHistoryApiListResponse,
  PromptHistoryGridRow,
  PromptHistoryMappingRequest,
  PromptPersonalItem,
} from '@/lib/types/promptHistory';

const API_PREFIX = '/prompts/history';

const cleanParam = (val: string | undefined | null) => {
  if (val === 'all' || val === '' || val === null || val === undefined) {
    return undefined;
  }
  return val;
};

// ─────────────────────────────────────────────────────────────
// Mapper: backend item  →  AG Grid row
// ─────────────────────────────────────────────────────────────
const mapApiItemToGridRow = (
  item: PromptHistoryApiItem,
): PromptHistoryGridRow => ({
  id: item.prompt_temp_id,
  df_yn: item.prompt_temp_df_val === 'Y',
  prmpt_tp: item.prompt_grp_nm ?? '',
  prmpt_tp_nm: item.prompt_temp_nm ?? '',
  ver: item.version != null ? `v${item.version}` : '',
  mn_prmpt: item.prompt_main_mix ?? '',
  add_prmpt: item.prompt_add_des ?? '',
  msg_role: item.msg_prompt ?? '',
  json_schema: item.json_schema ?? '',
  cre_dt: item.cre_dt ? item.cre_dt.split('T')[0] : '',
});

// ─────────────────────────────────────────────────────────────
// GET /api/v1/prompts/history
// ─────────────────────────────────────────────────────────────
const getPromptHistoryData = async (
  prompt: string | null = null,
  type: string | null = null,
  typeName: string | null = null,
  skip: number | null = null,
  limit: number | null = null,
): Promise<ApiListResponse> => {
  // Build query params — omit null/empty values
  const params: Record<string, string | number> = {};
  if (prompt && prompt !== 'all') params.prompt_grp_id = prompt;
  if (skip != null) params.skip = skip;
  if (limit != null) params.limit = limit;

  const response = (await apiClient.get<PromptHistoryApiListResponse>(
    API_PREFIX,
    {
      params,
    },
  )) as unknown as PromptHistoryApiListResponse;

  const items: PromptHistoryGridRow[] = (response.items ?? []).map(
    mapApiItemToGridRow,
  );

  return { items, total: response.total };
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/v1/prompts/history/set-default
// ─────────────────────────────────────────────────────────────
const setDefaultPrompt = async (
  promptTempId: string,
): Promise<PromptHistoryGridRow> => {
  const response = (await apiClient.patch<PromptHistoryApiItem>(
    `${API_PREFIX}/set-default`,
    { prompt_temp_id: promptTempId },
  )) as unknown as PromptHistoryApiItem;
  return mapApiItemToGridRow(response);
};

const getPromptPersonalInfo = async (
  prompt_id: string,
): Promise<PromptPersonalItem[]> => {
  const requestParams = {
    prompt_id: cleanParam(prompt_id),
  };

  return apiClient.get(`${API_PREFIX}/get_prompt_prsn_info`, {
    params: requestParams,
  });
};

const upsertPromptPersonal = async (
  prompt_id: string,
  prsn_des: string,
  prsn_fav: string,
): Promise<void> => {
  return apiClient.post(`${API_PREFIX}/upsert_prsn`, {
    prsn_prompt_usr_id: '',
    prompt_temp_id: prompt_id,
    prsn_prompt_des: prsn_des,
    prsn_prompt_fav: prsn_fav,
  });
};

// ─────────────────────────────────────────────────────────────
// Legacy batch (kept for backward compatibility)
// ─────────────────────────────────────────────────────────────
const batchPromptHistory = async (payload: PromptHistoryMappingRequest) => {
  const response = await apiClient.post(`${API_PREFIX}/batch`, payload);
  return response;
};

const unsetDefaultPrompt = async (promptGrpId: string): Promise<void> => {
  await apiClient.patch(`${API_PREFIX}/unset-default`, {
    prompt_grp_id: promptGrpId,
  });
};

export const promptHistoryService = {
  getPromptHistoryData,
  setDefaultPrompt,
  batchPromptHistory,
  getPromptPersonalInfo,
  unsetDefaultPrompt,
  upsertPromptPersonal,
};
