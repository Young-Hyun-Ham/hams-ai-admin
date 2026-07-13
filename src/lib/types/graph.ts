export interface GraphNode {
  id: string;
  label: string;
  properties: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  properties: Record<string, any>;
}

export interface VisualizationDataRes {
  nodes: GraphNode[];
  edges: GraphEdge[];
  total_nodes: number;
  total_edges: number;
}

export interface GraphChangesReq {
  addedNodes: {
    id: string;
    label: string;
    type: string;
    properties: Record<string, any>;
  }[];
  modifiedNodes: {
    id: string;
    properties: Record<string, any>;
  }[];
  deletedNodeIds: string[];
  addedEdges: {
    source: string;
    target: string;
    label: string;
  }[];
  deletedEdgeIds: string[];
  modifiedEdges: {
    id: string;
    label: string;
  }[];
}

export interface LocalGraphChanges {
  addedNodes: any[];
  modifiedNodes: Map<string, Record<string, any>>;
  deletedNodeIds: Set<string>;
  addedEdges: any[];
  deletedEdgeIds: Set<string>;
  modifiedEdges: Map<string, Record<string, any>>;
}

export interface ChnkBBoxInfo {
  chnk_id: string;
  page_nr: string;
  pos_lft_val: string;
  pos_top_val: string;
  pos_rgt_val: string;
  pos_bttm_val: string;
}

export interface GraphPredictionRequest {
  ten_id: string;
  stg_id: string;
  conv_id: string;
  question: string;
}
