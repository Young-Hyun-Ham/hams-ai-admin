import apiClient from '../apiClient';

import {
  DataListRes,
  SearchParams,
  ScheduleHistoryData,
  ResetRes,
} from '@/lib/types/schedule';
import { ApiResponseConstant } from '@/lib/types/chunk';

const API_PREFIX_SCHEDULE_HISTORY = '/schedule-history';

const API_PREFIX_SCHEDULE = '/schedules';

const API_PREFIX_CHUNK = '/chunk';

const getConstant = async (id: string): Promise<ApiResponseConstant[]> => {
  return await apiClient.get(API_PREFIX_CHUNK + '/common-code/' + id);
};

const getListSchedule = async (
  params: SearchParams,
  pagination: any,
): Promise<ScheduleHistoryData[]> => {
  const requestParams = new URLSearchParams();
  if (params.status && params.status !== 'all')
    requestParams.set('bat_job_sts_val', params.status);
  else requestParams.set('bat_job_sts_val', '');
  if (params.type && params.type !== 'all')
    requestParams.set('bat_job_exec_tp_cd', params.type);
  else requestParams.set('bat_job_exec_tp_cd', '');
  if (params.name) requestParams.set('bat_job_nm', params.name);
  else requestParams.set('bat_job_nm', '');
  if (params.dateRange.start)
    requestParams.set(
      'bat_job_from_dt',
      params.dateRange.start.toLocaleDateString('en-CA'),
    );
  else requestParams.set('bat_job_from_dt', '');
  if (params.dateRange.end)
    requestParams.set(
      'bat_job_to_dt',
      params.dateRange.end.toLocaleDateString('en-CA'),
    );
  else requestParams.set('bat_job_to_dt', '');

  if (pagination.pageSize) requestParams.set('limit', pagination.pageSize);
  if (pagination.pageSize)
    requestParams.set(
      'offset',
      String((pagination.page - 1) * pagination.pageSize),
    );

  const res = await apiClient.get<DataListRes[]>(API_PREFIX_SCHEDULE_HISTORY, {
    params: requestParams,
  });

  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item: DataListRes) => ({
    scheduleName: item.bat_job_nm,
    executionType: item.bat_job_exec_tp_cd,
    executionStatus: item.bat_job_sts_val,
    resultMessage: item.bat_job_rslt_msg,
    executionDate: item.bat_job_exec_dt,
    arguments: item.bat_job_argu_val,
    keywordArguments: item.bat_job_kw_argu_val,
    nextExecutionDate: item.bat_job_next_exec_dt,
  }));
};

const restartSchedule = async (schedule_name: string): Promise<ResetRes> => {
  return await apiClient.post(
    API_PREFIX_SCHEDULE + '/' + schedule_name + '/execute',
  );
};

const getTotalListSchedule = async (params: SearchParams): Promise<number> => {
  const requestParams = new URLSearchParams();
  if (params.status && params.status !== 'all')
    requestParams.set('bat_job_sts_val', params.status);
  else requestParams.set('bat_job_sts_val', '');
  if (params.type && params.type !== 'all')
    requestParams.set('bat_job_exec_tp_cd', params.type);
  else requestParams.set('bat_job_exec_tp_cd', '');
  if (params.name) requestParams.set('bat_job_nm', params.name);
  else requestParams.set('bat_job_nm', '');
  if (params.dateRange.start)
    requestParams.set(
      'bat_job_from_dt',
      params.dateRange.start.toLocaleDateString('en-CA'),
    );
  else requestParams.set('bat_job_from_dt', '');
  if (params.dateRange.end)
    requestParams.set(
      'bat_job_to_dt',
      params.dateRange.end.toLocaleDateString('en-CA'),
    );
  else requestParams.set('bat_job_to_dt', '');

  const res = await apiClient.get(API_PREFIX_SCHEDULE_HISTORY + '/total', {
    params: requestParams,
  });
  return Number(res);
};

export const scheduleService = {
  getTotalListSchedule,
  restartSchedule,
  getListSchedule,
  getConstant,
};
