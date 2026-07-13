import apiClient from '../apiClient';

import {
  ScheduleRequest,
  ScheduleResponse,
  ScheduleSearchParams,
  TaskResponse,
} from '@/lib/types/schedule';

const API_PREFIX_SCHEDULE = '/schedules';

const getSchedules = async (
  params: ScheduleSearchParams,
): Promise<ScheduleResponse> => {
  return apiClient.get(API_PREFIX_SCHEDULE, {
    params: params,
  });
};

const getTasks = async (): Promise<TaskResponse[]> => {
  return apiClient.get(API_PREFIX_SCHEDULE + '/tasks');
};

const upsertSchedule = async (
  data: ScheduleRequest,
): Promise<{ message: string }> => {
  return apiClient.post(API_PREFIX_SCHEDULE + '/upsert', data);
};

const deleteSchedule = async (name: string): Promise<{ message: string }> => {
  return apiClient.delete(`${API_PREFIX_SCHEDULE}/delete/${name}`);
};

export const scheduleService = {
  getSchedules: getSchedules,
  getTasks: getTasks,
  upsertSchedule: upsertSchedule,
  deleteSchedule: deleteSchedule,
};
