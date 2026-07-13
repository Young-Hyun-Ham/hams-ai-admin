interface FilterState {
  codeType: string;
  codeValue: string;
  table: string;
  search: string;
}
interface CodeChunk {
  cd_chnk_id: string;
  strm_cd: string;
  ctgy_nm: string;
  tab_nm: string;
  cd_val_id: string;
  chnk_txt_val: string;
  chnk_size_val: number;
  chnk_sts_cd: string;
  use_yn: string;
  del_yn: string;
  lcl_cre_dt: string;
  lcl_upd_dt: string;
}

interface CodeChunkList {
  total: number;
  items: CodeChunk[];
}

interface Option {
  label: string;
  value: string;
  code?: string;
}

interface SearchOptions {
  code_types: Option[];
  table: Record<string, Option[]>;
  code_values: Record<string, Option[]>;
}

export type { CodeChunk, CodeChunkList, FilterState, SearchOptions };
