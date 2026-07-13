interface NxApisRes {
  api_des: string;
  api_dsp_seq: string;
  api_endpt_addrs: string;
  api_intt_id: string;
  intt_ti_cntn: string;
  api_meth_but_id: string;
  api_meth_but_nm: string;
  api_pgm_nr: string;
  api_pgm_nm: string;
  api_dto_nm: string;
  api_dto_id: string;
  total_rows: number;
}

type NxMethod = 'get' | 'post' | 'put' | 'delete' | 'patch';

interface NxApis {
  id: string;
  endPoint: string;
  method?: NxMethod;
  headers?: string;
  intentId?: string;
  intentTil?: string;
  buttonId?: string;
  description: string;
  buttonName?: string;
  uiID?: string;
  uiName?: string;
  dto?: string;
  dtoId?: string;
  useYn?: string;
  totalRows: number;
}

export type { NxApisRes, NxApis, NxMethod };
