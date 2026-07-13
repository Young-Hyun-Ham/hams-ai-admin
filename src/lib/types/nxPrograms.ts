interface NxProgramsRes {
  ten_id: string;
  stg_id: string;
  pgm_nr: string;
  pgm_tcd: string | null;
  pgm_nm: string | null;
  intt_id: string | null;
  pgm_app_cd: string | null;
  pgm_sub_sys_cd: string | null;
  biz_cfg_div_cd: string | null;
}

interface NxPrograms {
  programNo: string;
  programTCode: string;
  programName: string;
  intentId?: string;
  type: string;
  module?: string;
  applicationType?: string;
}

interface GetNxProgramsRes {
  items: NxProgramsRes[];
  total: number;
}

export type { NxProgramsRes, GetNxProgramsRes, NxPrograms };
