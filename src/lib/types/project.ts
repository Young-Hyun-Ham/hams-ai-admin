// @/lib/types/project.ts
/**
 * [인수인계 보강 - 타입/직렬화]
 * - 답변관리 > 프로젝트에서 사용하는 타입
 */

import { ModeType } from '@/lib/types/common';

type ProjectFilter = {
  type?: string;
  name?: string;
};

interface ProjectTable {
  no?: number;
  id?: string;
  modeType: ModeType;
  ten_id: string;
  stg_id: string;
  bookmark_flag?: boolean; // 즐겨찾기 여부
  name: string; // Project Name
  owner_name: string; // Owner Name
  summary?: string; // Project Description
  sim_threshold?: number; // Similarity Threshold
  confident_threshold?: number;
  confident_threshold_gap?: number;
  fallback_channel?: string;
  fallback_msg?: string; // Fallback Message text
  greeting_channel?: string;
  greeting_msg?: string; // Greeting Message text
  project_status: string; // Project Status
  tenant_id?: string;
  stage_id?: string;
  created_at?: string;
  updated_at?: string;
  greeting_messages?: any[];
  fallback_messages?: any[];
}

export type { ProjectTable, ProjectFilter };
