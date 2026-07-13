export interface TagSearchForm {
  page?: number;
  pageSize?: number;
  type?: string; // all | main | parent | related
  tagName?: string;
}

export interface TagItem {
  id: string;
  mainword: string;
  description: string;
  synonyms: SynmItem[];
}

export interface SynmItem {
  id: string;
  seq: number;
  name: string;
}

export interface RelatedWordResponse {
  ten_id: string;
  stg_id: string;
  dmn_tag_id: string;
  dmn_tag_synm_seq: number;
  dmn_tag_synm_nm: string;
  dmn_tag_synm_sc: number;
  synm_tp_cd: string;
  lang_cd: string;
  regn_cd: string;
}

export interface TagListResponse {
  items: TagItem[];
  total: number;
}

// --- Tag History ---

export interface TagHistoryItem {
  ten_id: string;
  stg_id: string;
  dmn_tag_hst_id: string;
  dmn_tag_id: string;
  act_tp_cd: string;
  tag_tp_cd: string;
  dic_tp_cd: string;
  dmn_tag_synm_seq: number;
  befr_tag_nm: string;
  aftr_tag_nm: string;
  cre_usr_id: string;
  cre_dt: string;
  lcl_cre_dt: string;
  upd_usr_id: string;
  upd_dt: string;
  lcl_upd_dt: string;
  sec_ofc_id: string;
  dmn_tag_nm: string;
  del_yn: string;
}

export interface TagHistoryListResponse {
  items: TagHistoryItem[];
  total: number;
}

export interface TagCandidateRecommend {
  dmn_tag_cand_id: string;
  dmn_tag_cand_seq: number;
  dmn_tag_synm_seq: number;
  dmn_tag_appl_yn: string;
  dmn_tag_id: string;
  sim_sc: number;
  dmn_tag_nm: string;
}

export interface TagCandidateItem {
  dmn_tag_cand_id: string;
  dmn_tag_cand_nm: string;
  dmn_tag_cand_des: string;
  dmn_tag_id: string;
  cand_tp_cd: string;
  cand_tp_nm: string;
  std_appl_yn: string;
  cre_dt: string;
  recommends: TagCandidateRecommend[];
}

export interface TagCandidateResponse {
  page: number;
  page_size: number;
  total: number;
  items: TagCandidateItem[];
}

export interface TagCandidateSearchParams {
  cand_tp_cd?: string;
  std_appl_yn?: string;
  dmn_tag_cand_nm?: string;
  frm_dt?: string;
  to_dt?: string;
  page?: number;
  page_size?: number;
}

export interface TagCandidateRegisterPayload {
  dmn_tag_cand_id: string;
  dmn_tag_cand_desc: string;
  dmn_tag_cand_seq?: number | null;
  rcmd_dmn_tag_id?: string | null;
  is_register: boolean;
}
