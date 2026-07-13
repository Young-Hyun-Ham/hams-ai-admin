import apiClient from '../apiClient';

import { StructureRes, DataItemRes } from '@/lib/types/data';
import {
  RedisInfoRes,
  ColumnInfo,
  RedisMonitoringSearchReq,
  RedisMonitoringRes,
  RedisMonitoringDetailRes,
  ResetRes,
  RedisMonitoringDetailRow,
  RedisMonitoringRow,
} from '@/lib/types/redis';

const API_PREFIX_STRUCTURE = '/structures';
const API_PREFIX_DATA = '/redis';
const API_PREFIX_BUILDER = '/redisBuilder';

const cleanParam = (val: string | undefined | null) => {
  if (val === 'all' || val === '' || val === null || val === undefined) {
    return undefined;
  }
  return val;
};

const getStructureList = async (): Promise<StructureRes[]> => {
  return apiClient.get(API_PREFIX_STRUCTURE);
};

const getRedisInfo = async (
  tbl_nm: string,
  data_tp: string,
  use_yn: string,
): Promise<RedisInfoRes> => {
  const requestParams = {
    tbl_nm: cleanParam(tbl_nm),
    data_tp: cleanParam(data_tp),
    use_yn: cleanParam(use_yn),
  };

  return apiClient.get(`${API_PREFIX_DATA}/redis-mst`, {
    params: requestParams,
  });
};

const upsertRedisInfo = async (
  mst_id: string,
  tbl_nm: string,
  key_lst: string,
  fld_lst: string,
  mst_tp: string,
  mst_cntn: string,
  mst_des: string,
  use_yn: string,
): Promise<number> => {
  const requestParams = {
    mst_id: cleanParam(mst_id),
    tbl_nm: cleanParam(tbl_nm),
    key_lst: cleanParam(key_lst),
    fld_lst: cleanParam(fld_lst),
    mst_tp: cleanParam(mst_tp),
    mst_cntn: cleanParam(mst_cntn),
    mst_des: cleanParam(mst_des),
    use_yn: cleanParam(use_yn),
  };
  return apiClient.post(`${API_PREFIX_DATA}/upsert`, requestParams);
};

const getTableList = async (): Promise<string[]> => {
  return apiClient.get(`${API_PREFIX_DATA}/table-lst`, {});
};

const getColumnList = async (tbl_nm: string): Promise<ColumnInfo[]> => {
  return apiClient.get(`${API_PREFIX_DATA}/column-lst`, {
    params: {
      table_name: tbl_nm,
    },
  });
};

const getRedisSyncInfo = async (): Promise<RedisInfoRes> => {
  const requestParams = {};

  return apiClient.get(`${API_PREFIX_DATA}/get-sync-lst`, {
    params: requestParams,
  });
};

const getRedisMateSynch = async (payload: any) => {
  return apiClient.post(`${API_PREFIX_BUILDER}/batch-sync-data`, payload);
};

const getRedisMateDataSynch = async (payload: any) => {
  return apiClient.post(`${API_PREFIX_BUILDER}/runRedisMemoryTask`, payload);
};

const retrieveRedisMate = async (payload: any) => {
  return apiClient.post(`${API_PREFIX_BUILDER}/retrieveRedisData`, payload);
};

const upsertRedisMate = async (
  mode: string,
  tbl_nm: string,
  tp_cd: string,
  cntn: string,
  key_lst: string,
  fld_lst: string,
): Promise<void> => {
  const api_nm = mode === 'EDIT' ? 'update-redisData' : 'insert-redisData';
  return apiClient.post(`${API_PREFIX_BUILDER}/${api_nm}`, {
    redis_obj_mstr_tab_nm: tbl_nm,
    redis_obj_mstr_data_tp_cd: tp_cd,
    redis_obj_mstr_key_cntn: cntn,
    redis_obj_key_nms: key_lst.split(','),
    redis_obj_fld_nms: fld_lst.split(','),
  });
};

const creUpdDataList = async (data: DataItemRes[]): Promise<void> => {
  return apiClient.post(`${API_PREFIX_DATA}/upsert`, data);
};

const deleteDataList = async (id: string, seq: number): Promise<void> => {
  return apiClient.delete(`${API_PREFIX_DATA}/delete`, {
    params: {
      id: id,
      seq: seq,
    },
  });
};

const getRedisMonitoring = async (
  params: RedisMonitoringSearchReq,
): Promise<RedisMonitoringRow[]> => {
  const requestParams = new URLSearchParams({});
  if (params.bat_job_nm) {
    requestParams.set('bat_job_nm', params.bat_job_nm);
  }
  if (params.bat_job_exec_tp_cd && params.bat_job_exec_tp_cd !== 'all') {
    requestParams.set('bat_job_exec_tp_cd', params.bat_job_exec_tp_cd);
  }
  if (params.redis_sync_sts_cd && params.redis_sync_sts_cd !== 'all') {
    requestParams.set('redis_sync_sts_cd', params.redis_sync_sts_cd);
  }
  if (params.dateRange.start)
    requestParams.set(
      'redis_sync_exec_from_dt',
      params.dateRange.start.toLocaleDateString('en-CA'),
    );
  else requestParams.set('redis_sync_exec_from_dt', '');
  if (params.dateRange.end)
    requestParams.set(
      'redis_sync_exec_to_dt',
      params.dateRange.end.toLocaleDateString('en-CA'),
    );
  else requestParams.set('redis_sync_exec_to_dt', '');
  const res = await apiClient.get<RedisMonitoringRes[]>(
    API_PREFIX_DATA + '/get-mntr-lst',
    {
      params: requestParams,
    },
  );
  const data = Array.isArray(res) ? res : (res?.data ?? []);
  return data.map((item: RedisMonitoringRes) => ({
    id: item.bat_job_id,
    scheduleName: item.bat_job_nm,
    executionType: item.bat_job_exec_tp_cd,
    executionStatus: item.redis_sync_sts_cd,
    resultMessage: item.redis_sync_rslt_msg,
    executionDate: item.redis_sync_exec_dt,
    nextExecutionDate: item.redis_sync_next_exec_dt,
  }));
};

const getRedisMonitoringDetail = async (
  bat_job_id: string,
): Promise<RedisMonitoringDetailRow[]> => {
  const res = await apiClient.get<RedisMonitoringDetailRes[]>(
    API_PREFIX_DATA + '/get-mntr-dtl',
    {
      params: {
        bat_job_id: bat_job_id,
      },
    },
  );

  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item: RedisMonitoringDetailRes) => ({
    id: bat_job_id,
    seq: item.redis_sync_seq,
    status: item.redis_sync_dtl_sts_cd,
    message: item.redis_sync_dtl_rslt_msg,
    redisKey: item.redis_key_val,
    dataType: item.data_type,
    fieldData: item.redis_fld_val_cntn,
    keyCntn: item.redis_obj_mst_key_cntn,
    keyVal: item.redis_obj_mst_key_val,
    keyType: item.redis_obj_mst_data_tp_cd,
  }));
};

const restartSchedule = async (data: any): Promise<ResetRes> => {
  const request_data = {
    bat_job_id: data.id,
    redis_sync_seq: data.seq,
    redis_obj_mst_data_tp_cd: data.keyType,
    redis_obj_mst_key_cntn: data.redisKey,
    redis_obj_mst_key_val: data.fieldData,
  };
  return apiClient.post(API_PREFIX_BUILDER + '/singleRedisSync', request_data);
};

export const redisService = {
  getRedisMonitoringDetail,
  getStructureList,
  getRedisInfo,
  upsertRedisInfo,
  getRedisSyncInfo,
  upsertRedisMate,
  getRedisMateSynch,
  getRedisMateDataSynch,
  retrieveRedisMate,
  getTableList,
  getColumnList,
  creUpdDataList,
  deleteDataList,
  getRedisMonitoring,
  restartSchedule,
};
