// @/lib/types/dialogTask.ts
/**
 * [인수인계 보강 - 타입/직렬화]
 * - 답변관리 > 인텐트에서 사용하는 타입
 */

type DialogTaskFilter = {
  type?: string;
  name?: string;
};

interface Button {
  [key: string]: any;
}

interface Message {
  image?: string;
  message?: string; // scenarioId;Label
  buttonList?: Button[];
  scenarioId?: string;
  scenarioLabel?: string;
}

type DefaultResponse = {
  id?: string;
  // 변경전
  type?: string;
  delaySec?: number;
  messages?: Message[];
  channelCode?: string;
  receiveType?: string;
  // 변경후
  message?: string;
  scenarioId?: string;
  scenarioLabel?: string;
};

type Operator = 'AND' | 'OR' | 'NONE';

type ConditionalResponse = {
  id?: string;
  // 변경전
  operator?: Operator;
  patterns?: string;
  nextDialogTaskId?: string;
  messagesByChannelList?: DefaultResponse[];
  // 변경후
  keywords?: string;
  message?: string;
  scenarioId?: string;
  scenarioLabel?: string;
};

type DialogTaskTaskBody = {
  defaultResponse?: DefaultResponse;
  conditionalResponse?: ConditionalResponse[];
};

type UserQueryTable = {
  id?: string;
  sentence?: string;
  main_sentence_yn?: boolean;
};

interface DialogTaskTable {
  // Intent 데이터
  no?: number;
  id?: string;
  category_id: string;
  name: string;
  created_at?: string;
  updated_at?: string;
  task_body?: DialogTaskTaskBody;
  triggering_sentence_cnt?: number;
  triggering_sentence_list?: UserQueryTable[];
}

export type {
  DialogTaskTable,
  DialogTaskFilter,
  DialogTaskTaskBody,
  UserQueryTable,
  DefaultResponse,
  ConditionalResponse,
  Operator,
};
