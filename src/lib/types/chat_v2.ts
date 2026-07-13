interface ChatMessage {
  chatId: string;
  sessId: string;
  message: string | ChatAnswer;
  attachedFiles?: File[];
  role: 'user' | 'assistant';
  createdAt: Date;
  isNew?: boolean;
}

interface ChatMessageV2 {
  ten_id: string;
  stg_id: string;
  question: string;
}

interface ChatResponse {
  message: ChatAnswer;
}

interface ChunkURLResponse {
  url: string;
}

interface ChatAnswer extends ChatMessage {
  intt: string;
  duration: number;
  agentSources: AgentAnswerSource[];
}

interface AgentAnswerSource {
  sourceType: 'retrieval' | 'api' | 'chat' | 'pim';
  inttId: string;
  title: string;
  response: string;
  duration: number;
  originSource: string | null;
  responses: ResponseSource[];
}

interface RetrievalAnswerSource extends SourceResponse {
  previewFiles: string[];
  keywords: string[];
  chnkTitle: string;
  matchedKeywords: string[];
}
type ResponseSource =
  | RetrievalAnswerSource
  | ApiAnswerSource
  | PimAnswerSource
  | ChatAnswerSource;

interface SourceResponse {
  unitId: string;
  unitTitle: string;
  content: string;
  responsePerUnit: string;
  sourceRank: number;
}

interface ApiAnswerSource extends SourceResponse {
  specificFields: {
    [key: string]: string;
    json: string;
  };
}

interface PimAnswerSource extends SourceResponse {
  keywords: string[];
}

interface ChatAnswerSource extends SourceResponse {
  context: string[];
}

interface Thread {
  threadId: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  messages: ChatMessage[];
}
interface Coversation {
  conv_id: string;
  conv_ti_cntn: string;
  cre_dt: Date;
  upd_dt: Date;
}

interface TreeData {
  treeId: string;
  label: string;
  children?: TreeData[];
}

interface TreeDetailData {
  input: string;
  output: string;
  state: string;
}

// Waiting Type
// interface WaitingMessageProps {
//   text: string;
//   status: string;
// }

interface WaitingMessageProps {
  chat_prog_msg_cntn: string;
  chat_prog_step_cd: string;
  chat_prog_min_dp_dur: number;
}

// Tracking Data
type AgentType = 'retrieval' | 'api' | 'pim' | 'chat' | 'tbd';

interface TrackingDetail {
  docsFound?: number;
  source?: string;
  url?: string;
  relevance?: string;
  inttId?: string | null;
  apiDefnId?: string | null;
  outputRaw: string | object;
}

interface TrackingStep {
  id: string;
  loopName: string;
  agentType: AgentType;
  query: string;
  details: TrackingDetail;
}

interface TrackingData {
  sessionId: string;
  status: 'SUCCESS' | 'FAILED';
  totalTime: string;
  userInput: string;
  decomposedPlan: string[];
  steps: TrackingStep[];
}

interface DropdownOption {
  value: string;
  label: string;
}

interface Author {
  user_id: string;
  user_name: string;
}

interface UiInput {
  issu_tp_cd: string;
  issu_tp_nm: string;
  chk_req_cntn: string;
  strm_cd: string;
  strm_nm: string;
  mod_cd: string;
  mod_nm: string;
  pic_nm: string;
}

interface Tracking {
  intent_id: string;
  main_quest_cntn: string;
  primary_api_defn_id: string;
  primary_api_url: string;
}

interface Conversation {
  req_qry_cntn: string;
  ans_cntn: string;
}

interface MessageInfo {
  conv_id: string;
  conv_msg_id: string;
  answer_seq: number;
}

interface AnalysisLogReq {
  message_info: MessageInfo;
  author: Author;
  ui_input: UiInput;
  tracking: Tracking;
  conversation: Conversation;
}

export type {
  ChatMessage,
  ChatMessageV2,
  ChatAnswer,
  AgentAnswerSource,
  Thread,
  Coversation,
  ResponseSource,
  SourceResponse,
  RetrievalAnswerSource,
  ApiAnswerSource,
  PimAnswerSource,
  ChatAnswerSource,
  ChatResponse,
  ChunkURLResponse,
  TreeDetailData,
  TreeData,
  WaitingMessageProps,
  AgentType,
  TrackingStep,
  TrackingData,
  TrackingDetail,
  DropdownOption,
  AnalysisLogReq,
};
