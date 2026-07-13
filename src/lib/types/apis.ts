interface TotalStatus {
  total_call: number;
  success: number;
  error: number;
  processing: number;
}

interface ApiManagements {
  exec_sts_cd: string;
  api_intf_id: string;
  api_item_cd: string;
  api_item_val: string;
  ext_sndr_id: string;
  rcpt_id: string;
  http_sts_cd: string;
  api_snd_tms: string;
  http_err_msg: string;
  json_data_des: string;
}

interface ApiManagementsRes {
  total_status: TotalStatus;
  api_managements: ApiManagements[];
}

type Status = 'SUCCESS' | 'PROCESSING' | 'ERROR';

interface ApiHistoryRow {
  apiIntfId: string;
  execStsCd: Status;
  apiId: string;
  apiItem: string;
  extSndrId: string;
  rcptId: string;
  httpStsCd: string;
  apiSndTms: string;
  httpErrMsg?: string;
  jsonDataDes?: string;
}

interface SearchForm {
  date: string;
  apiEndpoint?: string;
  httpStatus: 'all' | '200' | '400' | '401' | '404' | '500';
  execStatus: 'all' | 'F' | 'I' | 'E';
  page?: number;
  pageSize?: number;
}

interface SearchReq {
  http_sts?: string;
  api_item?: string;
  dt_from?: string;
  dt_to?: string;
  page?: number;
  pageSize?: number;
}

interface DataItemRes {
  http_sts_cd?: string;
  http_sts_nm?: string;
  err_msg?: string;
  api_item?: string;
  sender?: string;
  receiver?: string;
  api_id?: string;
  called_at?: string;
  [key: string]: any;
}

interface DataListResponse {
  datas: DataItemRes[];
  total: number;
}

export type {
  ApiManagementsRes,
  TotalStatus,
  ApiManagements,
  ApiHistoryRow,
  Status,
  SearchForm,
  DataItemRes,
  DataListResponse,
  SearchReq,
};
