// @/lib/types/scenario.ts
/**
 * [인수인계 보강 - 타입/직렬화]
 * - 답변관리 > 시나리오에서 사용하는 타입
 */

type ScenarioFilter = {
  type?: string;
  name?: string;
};

type PositionProp = {
  x: number;
  y: number;
};

type DataProp = {
  type?: string;
  value?: string;
  [key: string]: any;
};

// react flow nodes
interface ScenarioNodes {
  id?: string;
  type?: string;
  position?: PositionProp;
  data?: DataProp;
  [key: string]: any;
}

// react flow nodes info
interface ScenarioEdges {
  id?: string;
  source?: string;
  target?: string;
  [key: string]: any;
}

interface ScenarioTable {
  no?: number;
  id?: number;
  category_id: string;
  name: string;
  nodes?: ScenarioNodes[];
  edges?: ScenarioEdges[];
  created_at?: string;
  updated_at?: string | null;
}

export type { ScenarioTable, ScenarioFilter };
