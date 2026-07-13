interface FormatRes {
  ten_id?: string;
  stg_id?: string;
  sec_ofc_id?: string;
  usr_id?: string | null;
  temp_id: string;
  temp_tp_cd: string;
  temp_tp_dtl_cd: string;
  temp_nm: string;
  temp_json_fmt_meta?: string;
  temp_des: string;
  temp_prvw_cntn?: string | null;
  use_yn: string;
  cre_usr_id?: string;
  cre_dt?: string;
  lcl_cre_dt?: string;
  upd_usr_id?: string;
  upd_dt?: string | null;
  lcl_upd_dt?: string;
  del_yn?: string;
  temp_html_cntn?: string;
  _isNew: boolean;
  _isEdit: boolean;
}

interface FormatListResponse {
  total: number;
  items: FormatRes[];
}

interface FilterState {
  main_type: string | null;
  sub_type: string | null;
  search: string | null;
}

interface ApiListResponse {
  items: FormatRes[];
  total: number;
}

interface FormatMappingItem {
  temp_id?: string;
  temp_tp_cd: string;
  temp_tp_dtl_cd: string;
  temp_nm: string;
  temp_json_fmt_meta?: string;
  temp_html_cntn: string;
  temp_des: string;
  temp_prvw_cntn: string;
  use_yn?: string;
}

interface FormatMappingRequest {
  creates: FormatMappingItem[];
  updates: FormatMappingItem[];
  deletes: string[];
}

export type {
  FormatRes,
  FormatListResponse,
  FilterState,
  ApiListResponse,
  FormatMappingItem,
  FormatMappingRequest,
};
