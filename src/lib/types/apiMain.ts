export interface ApiMainIntentInfo {
  intt_id: string;
  intt_ti_cntn: string;
  intt_txt_val: string;
  intt_des: string;
}

export interface ApiMainIntentTxt {
  intt_id: string;
  intt_seq: number;
  intt_txt_val: string;
}

export interface ApiMainIntentDmnLst {
  intt_id: string;
  dmn_tag_id: string;
  dmn_tag_nm: string;
}

export interface ApiMainIntentDmnStr {
  intt_id: string;
  dmn_tag_nm: string;
}

export interface ApiMainPrmtLst {
  api_defn_id: string;
  prmt_set_id: string;
  prmt_set_nm: string;
  prmt_set_des: string;
}

export interface ApiMainDtoDtl {
  api_defn_id: string;
  in_dto_id: string;
  in_dto_nm: string;
  out_dto_id: string;
  out_dto_nm: string;
  api_intt_id: string;
  api_pgm_nr: string;
  api_pgm_nm: string;
  api_endpt_addrs: string;
  strm_cd: string;
  mod_cd: string;
}

export interface ApiMainApiInfo {
  intt_info: ApiMainIntentInfo[];
  intt_txt: ApiMainIntentTxt[];
  dmn_tag_lst: ApiMainIntentDmnLst[];
  dmn_tag_str: ApiMainIntentDmnStr[];
  prmt_lst: ApiMainPrmtLst[];
  dto_lst: ApiMainDtoDtl[];
}

export interface ApiMainPrmtInfo {
  api_defn_id: string;
  prmt_set_id: string;
  prmt_set_nm: string;
  api_dto_id: string;
  api_dto_fld_nm: string;
  api_fld_ovrd_des: string;
}

export interface ApiMainDtoLst {
  api_defn_id: string;
  api_dto_id: string;
  api_dto_fld_id: string;
  api_dto_fld_nm: string;
  api_dto_fld_data_tp_cd: string;
  api_dto_fld_ref_id: string;
  prmt_set_id: string;
  api_fld_ovrd_mand_yn: string;
  valid_rege_cntn: string;
  min_ln: number;
  max_ln: number;
  samp_val: string;
  enum_val: string;
  api_fld_ovrd_des: string;
  api_fld_ovrd_use_yn: string;
}

export interface ApiMainDtoInfo {
  prmt_info: ApiMainPrmtInfo[];
  dto_in: ApiMainDtoLst[];
  dto_in_dtl: ApiMainDtoLst[];
  dto_out: ApiMainDtoLst[];
  dto_out_dtl: ApiMainDtoLst[];
}

export interface SchemaResponseApi {
  api_pgm_nr: string;
  api_defn_id: string;
  api_endpt_addrs: string;
}

export interface SchemaResponseListApi {
  datas: SchemaResponseApi[];
}
