export interface ScheduleFormData {
  key?: string;
  schedule_name: string;
  schedule_type: string;
  active: boolean;
  task: string;
  schedule: string;
  last_run_at: string;
  parameter: string;
  parameter_input?: string;
  key_parameter: string;
  key_parameter_input?: string;
  execution: number;
  view: string;
  minute: string;
  hour: string;
  day_of_week: string;
  day_of_month: string;
  month_of_year: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export interface ScheduleOutput {
  key: string;
  schedule_name: string;
  schedule_type: string;
  active: boolean;
  task: string;
  schedule: string;
  last_run_at: string;
  args: string;
  key_parameter: string;
  execution: number;
}

interface ScheduleSearchParams {
  scl_nm?: string;
  use_yn?: string;
}

interface ScheduleDetail {
  name: string;
  task: string;
  schedule: Record<string, any>;
  args: any[];
  kwargs: Record<string, any>;
  enabled: boolean;
  last_run_at: string;
  total_run_count: number;
}

interface ScheduleResponse {
  [taskName: string]: ScheduleDetail;
}

interface TaskResponse {
  name: string;
  doc: string;
}

interface Crontab {
  minute: string;
  hour: string;
  day_of_week: string;
  day_of_month: string;
  month_of_year: string;
}

interface ScheduleRequest {
  name: string;
  task: string;
  interval_seconds: number;
  crontab: Crontab | null;
  args: any[];
  kwargs: Record<string, any>;
  enabled: boolean;
  mode: string;
}

interface ScheduleHistoryData {
  scheduleName: string;
  executionType: string;
  executionStatus: string;
  resultMessage: string;
  executionDate: string;
  arguments: string;
  keywordArguments: string;
  nextExecutionDate: string;
}

interface SearchParams {
  name?: string;
  status?: string;
  type?: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}

type SearchbBox = {
  name?: string;
  status?: string;
  type?: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
};

interface DataListRes {
  bat_job_nm: string;
  bat_job_exec_tp_cd: string;
  bat_job_sts_val: string;
  bat_job_rslt_msg: string;
  bat_job_exec_dt: string;
  bat_job_argu_val: string;
  bat_job_kw_argu_val: string;
  bat_job_next_exec_dt: string;
}

interface ResetRes {
  message: string;
}

interface Option {
  label: string;
  value: string;
  code?: string;
}

export type {
  ScheduleSearchParams,
  ScheduleResponse,
  ScheduleDetail,
  TaskResponse,
  ScheduleRequest,
  Option,
  DataListRes,
  ResetRes,
  SearchbBox,
  SearchParams,
  ScheduleHistoryData,
};
