import { DataListRow } from './intent';
import { ApiInfo } from './routerBuilder';

import { NxApis } from '@/lib/types/nxApis';

interface SearchQueryItem {
  status: string;
  module: string;
  stream: string;
  search_param: string;
  page: number;
  page_size: number;
}

interface ApiAnalysis {
  row_status: 'S' | 'U';
  anal_log_id: string;
  anal_sts_cd: string;
  anal_sts_nm: string;
  req_qry_cntn: string;
  cre_usr_id: string;
  issu_tp_cd: string;
  issu_tp_nm: string;
  ans_cntn: string;
  chk_req_cntn: string;
  strm_nm: string;
  mod_nm: string;
  pic_nm: string;
  api_url: string;
  cor_rmk: string;
  main_quest_cntn: string;
  lcl_cre_dt: string;
  lcl_upd_dt: string;
  actionTaken: string;
}

interface ApiAnalysisRes {
  page: number;
  page_size: number;
  total: number;
  items: ApiAnalysis[];
}

interface ApiAnalysisReq {
  anal_log_id: string;
  anal_sts_cd: string;
  anal_sts_nm: string;
  cor_rmk: string;
}

interface RouterRowResponse {
  total: number;
  page: number;
  page_size: number;
  items: RouterRow[];
}

interface RouterRow {
  api_rter_id: string;
  api_rter_nm: string;
  api_rter_des: string;
  intt_id: string;
  intent_title: string;
  rter_step_seq: number;
  rter_step_nm: string;
  rter_step_tp_cd: string;
  endpoint: string;
  ctnu_on_err_yn: string;
  rter_strm_cd: string;
  rter_biz_cls_cd: string;
  rter_dtl_cls_cd: string;
}

interface SearchRouterRow {
  routerId?: string;
  routerName?: string;
  module?: string;
  page?: number;
  pageSize?: number;
}

interface ApiItem {
  id: string;
  endpoint: string;
  intentId: string;
  intentTitle: string;
  buttonId: string;
  description: string;
  buttonName: string;
  dto: string;
}

interface SearchApiItem {
  module: string;
  stream: string;
  search: string;
}

interface ChunkRow {
  id: number;
  codeType: string;
  category: string;
  table: string;
  code: string;
  chunkPreview: string;
  status: string;
  createDate: string;
  updateDate: string;
  fullContent: string;
}

interface SearchChunkRow {
  codeType: string;
  table: string;
}

interface SchemaScenario {
  prmtSetId: string;
  prmtSetName: string;
}

interface SchemaDto {
  api_defn_id: string;
  module_name: string;
  menuId: string;
  endpoint: string;
  reqDtoName: string;
  resDtoName: string;
  scenarios: SchemaScenario[];
}

interface ApiRouterPayload {
  routerName: string;
  intentId?: string;
  intentList?: DataListRow[] | undefined;
  stream: string;
  module: string;
  pageTitle: string;
  apis: ApiInfo[];
}

interface ApiDetailResponse {
  id: string;
  name: string;
  intentNm: string;
  endpoint: string;
  method: string;
  category: string;
  requestDtoName: string;
  responseDtoName: string;
  requestDto: any;
  responseDto: any;
}

export type {
  ApiDetailResponse,
  SchemaScenario,
  SchemaDto,
  SearchQueryItem,
  RouterRowResponse,
  RouterRow,
  SearchRouterRow,
  ApiItem,
  SearchApiItem,
  ChunkRow,
  SearchChunkRow,
  ApiAnalysisRes,
  ApiAnalysis,
  ApiAnalysisReq,
  ApiRouterPayload,
};
