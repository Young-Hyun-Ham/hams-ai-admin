// Types for Prompt Template Management

export interface PromptMessage {
  prompt_msg_id: string;
  prompt_msg_role_cd: string;
  prompt_msg_cntn: string;
  prompt_msg_seq: number;
}

export interface PromptOutput {
  prompt_oput_id: string;
  prompt_oput_key: string;
  prompt_oput_data_tp_cd: string;
  prompt_oput_json_fmt_cntn: string;
  prompt_oput_des: string;
}

export interface PromptTemplate {
  prompt_temp_id: string;
  prompt_grp_id: string;
  prompt_temp_ver: string;
  prompt_temp_nm: string;
  prompt_temp_df_val: string;
  prompt_temp_des: string;
  prompt_mapp_des: string;
  prompt_fltr_des: string;
  prompt_add_des: string;
  prompt_api_temp_yn: string; // 'Y' = API template, 'N' = normal
  prompt_msg: PromptMessage[];
  prompt_oput: PromptOutput | null;
}

export interface PromptTemplateSearchParams {
  prompt_grp_id?: string;
}

export interface PromptTemplateSaveRequest {
  prompt_temp_id?: string;
  prompt_grp_id: string;
  prompt_temp_ver?: string;
  prompt_temp_nm: string;
  prompt_temp_df_val?: string;
  prompt_temp_des: string;
  prompt_mapp_des: string;
  prompt_fltr_des: string;
  prompt_add_des: string;
  prompt_msg: {
    prompt_msg_id: string | null;
    prompt_msg_role_cd: string;
    prompt_msg_cntn: string;
    prompt_msg_seq: number;
  }[];
  prompt_oput: Omit<PromptOutput, 'prompt_oput_id'> | null;
  edit_yn?: string;
}

// --- Form types used by page.tsx ---

export interface PromptManageFilter {
  group?: string;
  subGroup?: string;
}

export type PromptManageData = {
  promptGrpId: string;
  promptTempId: string;
  promptTempNm: string;
  promptTempVer: string;
  promptTempDes: string;
  promptMapDes: string;
  promptFltDes: string;
  promptAddDes: string;
  promptOput?: {
    promptOputKey?: string;
    promptOputDataTpCd?: string;
    promptOputJsonFmtCntn?: string;
    promptOputDes?: string;
  };
};

export const DEFAULT_FORM_VALUES: PromptManageData = {
  promptGrpId: '',
  promptTempId: '',
  promptTempNm: '',
  promptTempVer: '',
  promptTempDes: '',
  promptMapDes: '',
  promptFltDes: '',
  promptAddDes: '',
  promptOput: {
    promptOputKey: '',
    promptOputDataTpCd: '',
    promptOputJsonFmtCntn: '',
    promptOputDes: '',
  },
};

export interface MessageRole {
  promptMsgId: string | null;
  promptMsgRoleCd: string;
  promptMsgCntn: string;
}

export const DEFAULT_MESSAGE_ROLES: MessageRole[] = [
  { promptMsgId: null, promptMsgRoleCd: 'SYSTEM', promptMsgCntn: '' },
  { promptMsgId: null, promptMsgRoleCd: 'ASSISTANT', promptMsgCntn: '' },
  { promptMsgId: null, promptMsgRoleCd: 'USER', promptMsgCntn: '' },
];

export interface PromptGrp {
  prompt_grp_id: string;
  prompt_par_id: string | null;
  prompt_grp_nm: string;
  prompt_grp_sort_ord?: number;
  prompt_df_val?: string;
  del_yn?: string;
}

export interface PromptGrpBatchRequest {
  create: PromptGrp[];
  update: PromptGrp[];
  delete_ids: string[];
}

export interface PromptGrpBatchResponse {
  created: PromptGrp[];
  updated: PromptGrp[];
  deleted: string[];
}
