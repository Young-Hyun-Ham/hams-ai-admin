interface MenuItem {
  id: string;
  code: string;
  title: string;
  level: number;
  path: string;
  children: MenuItem[];
  isOpen?: boolean;
}

interface FilterState {
  prompt: string;
  type: string;
  typeName: string;
}

interface PromptHistoryGridRow {
  id: string;
  df_yn: boolean;
  prmpt_tp: string;
  prmpt_tp_nm: string;
  ver: string;
  mn_prmpt: string;
  add_prmpt: string;
  msg_role: string;
  json_schema: string;
  cre_dt: string;
  _isNew?: boolean;
  _isEdit?: boolean;
}

/** Raw response item from GET /api/v1/prompts/history */
interface PromptHistoryApiItem {
  prompt_temp_id: string;
  prompt_grp_id: string;
  prompt_grp_nm: string | null;
  prompt_temp_nm: string | null;
  prompt_temp_df_val: string | null; // 'Y' | 'N'
  prompt_temp_des: string | null;
  prompt_mapp_des: string | null;
  prompt_add_des: string | null;
  cre_dt: string | null;
  version: number | null;
  msg_prompt: string | null;
  json_schema: string | null;
  prompt_main_mix: string | null;
}

/** Raw API list response */
interface PromptHistoryApiListResponse {
  items: PromptHistoryApiItem[];
  total: number;
}

/** Legacy grid-level list response */
interface ApiListResponse {
  items: PromptHistoryGridRow[];
  total: number;
}

interface PromptHistoryMappingRequest {
  creates: PromptHistoryGridRow[];
  updates: PromptHistoryGridRow[];
  deletes: string[];
}

interface PromptPersonalItem {
  prompt_grp_id: string;
  prompt_temp_id: string;
  prompt_temp_nm: string;
  prompt_main_before_json: string;
  prompt_main_json: string;
  prompt_main_after_json: string;
  prsn_prompt_des: string;
  prompt_temp_ver: number;
  cre_dt: string;
}

interface PromptPersonalLst {
  prmt_info: PromptPersonalItem[];
}

export type {
  MenuItem,
  FilterState,
  PromptHistoryGridRow,
  PromptHistoryApiItem,
  PromptHistoryApiListResponse,
  ApiListResponse,
  PromptHistoryMappingRequest,
  PromptPersonalItem,
  PromptPersonalLst,
};
