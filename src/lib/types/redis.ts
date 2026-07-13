export interface FilterState {
  stream: string;
  module1: string;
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

export interface RedisSyncDt {
  redis_sync_exec_dt: string;
  redis_sync_next_exec_dt: string;
}

export interface RedisMstGrp {
  redis_obj_mst_id: string;
  redis_obj_mst_tb_nm: string;
  redis_obj_mst_tb_count: number;
}

export interface RedisMst {
  redis_obj_mst_id: string;
  redis_obj_mst_tb_nm: string;
  redis_obj_mst_data_tp_cd: string;
  intg_cd_val_des: string;
  redis_obj_mst_key_cntn: string;
  redis_obj_mst_des: string;
  use_yn: string;
  is_display_map: string;
}

export interface RedisKey {
  redis_obj_key_id: string;
  redis_obj_key_seq: string;
  redis_obj_key_nm: string;
  use_yn: string;
}

export interface RedisFld {
  redis_obj_fld_id: string;
  redis_obj_fld_seq: string;
  redis_obj_fld_nm: string;
  use_yn: string;
}

export interface RedisInfoRes {
  data_dt: RedisSyncDt[];
  data_grp: RedisMstGrp[];
  data_mst: RedisMst[];
  data_key: RedisKey[];
  data_fld: RedisFld[];
}

export interface RedisExpandItemDtl {
  tbl_id: string;
  tbl_nm: string;
  mst_tp_cd: string;
  mst_tp_nm: string;
  mst_cntn: string;
  mst_des: string;
  use_yn: string;
  redis_key: string[];
  redis_fld: string[];
  change_type?: string;
}
export interface RedisExpandItem {
  tbl_nm: string;
  tbl_count: number;
  sync_yn: string;
  last_sync: string;
  next_sync: string;
  details: RedisExpandItemDtl[];
}

export interface TableInfo {
  table_name: string;
}

export interface ColumnInfo {
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default: string;
  character_maximum_length: number;
}

export interface RedisMonitoringSearchReq {
  bat_job_nm?: string;
  bat_job_exec_tp_cd?: string;
  redis_sync_sts_cd?: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}

export interface RedisMonitoringRes {
  bat_job_id: string;
  bat_job_nm: string;
  bat_job_exec_tp_cd: string;
  redis_sync_sts_cd: string;
  redis_sync_rslt_msg: string;
  redis_sync_exec_dt: string;
  redis_sync_next_exec_dt: string;
}

export interface RedisMonitoringDetailRes {
  redis_sync_seq: string;
  redis_sync_dtl_sts_cd: string;
  redis_sync_dtl_rslt_msg: string;
  redis_key_val: string;
  data_type: string;
  redis_fld_val_cntn: string;
  redis_obj_mst_key_cntn: string;
  redis_obj_mst_key_val: string;
  redis_obj_mst_data_tp_cd: string;
}

export interface RedisMonitoringRow {
  id?: string;
  scheduleName?: string;
  executionType?: string;
  executionStatus?: string;
  resultMessage?: string;
  executionDate?: string;
  nextExecutionDate?: string;
  isDetailRow?: boolean;
  parentData?: RedisMonitoringRow;
}

export interface RedisMonitoringDetailRow {
  id?: string;
  seq?: string;
  status?: string;
  message?: string;
  redisKey?: string;
  dataType?: string;
  fieldData?: string;
}

export interface ResetRes {
  status: string;
  message: string;
}
