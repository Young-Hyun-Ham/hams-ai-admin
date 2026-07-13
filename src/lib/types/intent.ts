interface ExpandQuestionRes {
  intt_id: string;
  intt_seq: string;
  intt_txt_val: string;
}

interface WordDataRes {
  intt_id: string;
  intt_seq: string;
  dmn_tag_nm: string;
}

interface SuggestWordRes {
  dmn_tag_id: string;
  dmn_tag_nm: string;
}

interface DataListRow {
  id: string;
  type: string;
  typeCd: string;
  processId: string;
  intentId: string;
  mainQuestion: string;
  flag: 'I' | 'C' | 'U';
}

interface ExpandRow {
  id: string;
  intentId: string;
  expandQuestion: string;
  flag: 'I' | 'C' | 'U';
}

interface WordRow {
  id: string;
  intentId: string;
  showWordData: string;
  wordData: string;
  wordId: string;
  flag: 'I' | 'C' | 'U';
}

interface IntentCombobox {
  menu_id: string;
  menu_name: string;
  pgm_nr: string;
}

interface FilterSearchReq {
  stream_id: string;
  module_id?: string;
  module_id_snd?: string;
  page_title?: string;
  search_term?: string;
}

interface DataListRes {
  agt_tp: string;
  agt_tp_cd: string;
  process_id: string;
  intt_id: string;
  intt_txt_val: string;
}

interface FilterState {
  stream: string;
  module: string;
  pageTitle?: string;
  search: string;
  page?: number;
  pageSize?: number;
}

interface BizkeyProgram {
  pgm_id: string;
  pgm_tcd: string;
  pgm_nm: string;
  strm_cd: string;
  mod_cd: string;
}

interface IntentActionInfo {
  intt_mapp_id: string;
  hiera_id: string;
  intt_id: string;
  intt_nm: string;
  intt_trgt_cd: string;
  intt_act_cd: string;
  intt_ti_cntn: string;
}

interface IntentActionInfoRes {
  datas: IntentActionInfo[];
}

interface IntentActionInfoSave {
  intt_id: string;
  intt_ti_cntn: string;
  intt_txt_val: string;
  intt_des: string;
  agt_tp_cd: string;
  intt_nm: string;
  intt_trgt_cd: string;
  intt_act_cd: string;
  intt_mapp_id: string;
  hiera_id: string;
}

export type {
  ExpandQuestionRes,
  WordDataRes,
  DataListRow,
  ExpandRow,
  WordRow,
  IntentCombobox,
  FilterSearchReq,
  FilterState,
  DataListRes,
  SuggestWordRes,
  BizkeyProgram,
  IntentActionInfo,
  IntentActionInfoRes,
  IntentActionInfoSave,
};
