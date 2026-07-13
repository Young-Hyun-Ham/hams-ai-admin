export interface Rule {
  id: number;
  master_id: number;
  rule_type: 'BACKBONE_INCLUDE' | 'SEMANTIC_RELATION';
  source: string;
  target: string;
  relation: string; // e.g. "[:INCLUDE]", "[:NEXT]"
  shape: 'SOLID' | 'DASHED' | 'CURVE' | 'CORNER';
  color: string; // hex color e.g. "#94A3B8"
  sourceMarker: string;
  targetMarker: string;
  prompt: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Marker {
  id: string;
  name: string;
}

export interface MasterRecord {
  pipeline_name: string;
  global_prompt: string;
}

export interface Option {
  value: string;
  text: string;
}
