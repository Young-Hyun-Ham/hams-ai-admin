interface AgentItem {
  flowise_agt_id: string;
  flowise_agt_nm: string;
  icon?: React.ReactNode;
}

interface AgentResponse {
  total: number;
  items: AgentItem[];
}

interface AgentCardProps {
  agent: AgentItem;
  isActive: boolean;
  index: number;
  onSelect: (agent: AgentItem) => void;
}

interface AgentContentProps {
  selectedAgt: AgentItem;
}

interface NodeMappingRow {
  flowise_agt_id: string | null;
  flowise_nd_id: string;
  flowise_nd_nm: string;
  chat_prog_step_id: string;
  _isNew: boolean;
  _isEdit: boolean;
}

interface NodeMappingResponse {
  total: number;
  items: NodeMappingRow[];
}

interface StepCodeRow {
  chat_prog_step_id: string;
  chat_prog_step_cd: string;
  chat_prog_step_ord_nr: number;
  chat_prog_msg_cntn: string;
  chat_prog_min_dp_dur: number;
  flowise_agt_id: string;
  _isNew: boolean;
  _isEdit: boolean;
}

interface StepCodeResponse {
  total: number;
  items: StepCodeRow[];
}

interface NodeMappingTabProps {
  rowData: NodeMappingRow[];
  stepCodeOptions: StepCodeRow[];
  onRowsChange: (rows: NodeMappingRow[]) => void;
  syncNodesOfAgent: () => void;
}

interface ProgressMessageTabProps {
  selectedAgt: AgentItem;
  stepCodeOptions: StepCodeRow[];
  onRowsChange: (rows: StepCodeRow[]) => void;
  onRowDelete: (rows: StepCodeRow) => void;
}

interface ProgressMessageReq {
  created: StepCodeRow[];
  updated: StepCodeRow[];
  deleted: StepCodeRow[];
}

interface NodeMappingReq {
  updated: NodeMappingRow[];
}

interface NxChatProgMgtRequest {
  step_mapping: ProgressMessageReq;
  node_mapping: NodeMappingReq;
}

export type {
  AgentItem,
  AgentCardProps,
  AgentResponse,
  AgentContentProps,
  NodeMappingRow,
  NodeMappingResponse,
  StepCodeResponse,
  StepCodeRow,
  NodeMappingTabProps,
  ProgressMessageTabProps,
  ProgressMessageReq,
  NodeMappingReq,
  NxChatProgMgtRequest,
};
