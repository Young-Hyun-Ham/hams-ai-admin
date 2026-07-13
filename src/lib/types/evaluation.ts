interface FilterState {
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  flow: string | null;
  min_overall_score: string | null;
}

interface Evaluation {
  ten_id: string;
  stg_id: string;
  sec_ofc_id: string;
  usr_id: string;

  eval_exec_id: string; // UUID
  eval_exec_flow_id: string;
  eval_exec_snro_nm: string;
  eval_exec_dt: string; // ISO datetime string
  eval_oa_sc: number;

  metrics: Record<string, number>;

  eval_case_quest_cntn: string;
  eval_case_ans_cntn: string;
  eval_case_ctxt: string[];

  cre_usr_id: string | null;
  cre_dt: string | null;
  lcl_cre_dt: string | null;
  upd_usr_id: string | null;
  upd_dt: string | null;
  lcl_upd_dt: string | null;
  del_yn: string | null;
}

interface EvaluationListResponse {
  items: Evaluation[];
  total: number;
}

export type { FilterState, EvaluationListResponse, Evaluation };
