// @/lib/types/entity.ts
/**
 * [인수인계 보강 - 타입/직렬화]
 * - 탑변관리 > 엔티티에서 사용하는 타입
 */

type EntityFilter = {
  type?: string;
  name?: string;
};

interface EntityTable {
  no?: number;
  id?: string;
  sec_ofc_id?: string;
  user_id?: string;
  name: string;
  entries?: Entry[];
  project_id?: string;
  tenant_id?: string;
  stage_id?: string;
  created_at?: string;
}

interface EntityTableList {
  no?: number;
  id?: string;
  sec_ofc_id?: string;
  user_id?: string;
  name: string;
  entries?: string;
  project_id?: string;
  tenant_id?: string;
  stage_id?: string;
  created_at?: string;
}

type Entry = {
  id: string;
  name: string;
  synonyms: string[];
};

type AssignedIntent = {
  id?: string;
  name?: string;
  patterns?: string;
};

export type {
  EntityTable,
  EntityTableList,
  EntityFilter,
  Entry,
  AssignedIntent,
};
