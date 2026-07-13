export interface FilterState {
  stream: string;
  module: string;
  pageTitle: string;
  structureType: string;
  search: string;
}

export interface StructureRes {
  id: string;
  type_code: string;
  type_name: string;
  status: string;
}

export interface DataColRes {
  struc_defn_id: string;
  struc_defn_cd: string;
  attr_seq: number;
  attr_lab_nm: string;
  attr_col_nm: string;
  attr_dsp_seq: number;
  ui_compo_cd: string;
  attr_rqrd_yn: string;
}

export interface DataItemRes {
  strm_cd: string;
  mod_cd: string;
  pgm_id: string;
  pgm_tcd?: string;
  struc_enty_id: string;
  struc_defn_cd: string;
  struc_enty_seq: number;
  attr_val1?: string;
  attr_val2?: string;
  attr_val3?: string;
  attr_val4?: string;
  attr_val5?: string;
  attr_val6?: string;
  attr_val7?: string;
  attr_val8?: string;
  attr_val9?: string;
  attr_val10?: string;
  [key: string]: any;
  _isNew?: boolean;
  _isEdit?: boolean;
}

export interface DataListResponse {
  datas: DataItemRes[];
  datas_col: DataColRes[];
  total: number;
}
