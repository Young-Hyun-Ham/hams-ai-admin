export type NodeType = 'START' | 'API' | 'LOGIC';

export interface FieldPathItem {
  fieldId: string;
  apiId: string;
  dtoId: string;
  type?: string;
  index?: string;
}

export interface FieldMapping {
  sourceFieldId: string;
  sourceField: string;
  sourceType: string;
  targetFieldId: string;
  targetField: string;
  targetType: string;
  logic?: string;
  sourcePath?: FieldPathItem[];
  targetPath?: FieldPathItem[];
}

export interface ConditionRule {
  id: string;
  field: string;
  operator: string;
  type: string;
  value: string;
}
export interface BranchCondition {
  rules: ConditionRule[];
  logic: string;
}

export interface NodeConfig {
  mappings: FieldMapping[];
  branch_text?: string;
  evaluation_type?: string;
  condition?: BranchCondition;
  continue_on_error?: boolean;
  is_validation_step?: boolean;
  step_name?: string;
  step_description?: string;
}

export interface ApiDataContextType {
  apis: ApiInfo[];
  dtos: Record<string, ApiDto>;
  loading: boolean;
}
export interface ConditionalField {
  fieldId: string;
  mandatory: boolean;
}

export interface ValidationScenario {
  scenarioId: string;
  scenarioName: string;
  triggerField: string;
  triggerValue: string;
  conditionalFields: ConditionalField[];
  mandatoryPolicy: string;
}

export interface ApiInfo extends ApiDto {
  id: string;
  intentName: string;
  name: string;
  endpoint: string;
  method: string;
  category: string;
  validationScenarios?: ValidationScenario[];
}

export interface RouterStep {
  id: string;
  type: NodeType;
  name: string;
  apiId?: string;
  condition?: string;
  position: { x: number; y: number };
}

export interface RouterMap {
  fromStepId: string;
  toStepId: string;
  fromField: string;
  toField: string;
  dataType: string;
}

export interface RouterConfig {
  id: string;
  intentId: string;
  steps: RouterStep[];
  mappings: RouterMap[];
  status: 'Draft' | 'Active' | 'Inactive';
}

export interface DtoField {
  fieldId: string;
  dtoId: string;
  name: string;
  type: string;
  regex?: string;
  length?: string;
  sample?: string;
  enumValue?: string;
  description?: string;
  children?: DtoField[];
  path?: string;
}

export interface ApiDto {
  apiId: string;
  requestDtoName: string;
  responseDtoName: string;
  requestDto: DtoField[];
  responseDto: DtoField[];
}

export interface Intent {
  id: string;
  name: string;
  description?: string;
}

export interface FlowDesign {
  nodes: any[];
  edges: any[];
  nodeConfigs: Record<string, any>;
}

export interface BERouterResponse {
  intent_id: string;
  router_name: string;
  router_desc: string;
  router_id: string;
  stream_code: string;
  biz_cls_cd: string;
  dtl_cls_cd: string;
  flow_design: string;
  steps: any[];
  [key: string]: any;
}

export interface RouterDetailResponse {
  id: string;
  intentId: string;
  intentList?: any[];
  routerName: string;
  routerDescription: string;
  stream_code: string;
  biz_cls_cd: string;
  dtl_cls_cd: string;
  nodes: any[];
  edges: any[];
  steps: any[];
  nodeConfigs: Record<string, any>;
  status: string;
}

export interface SaveDeployRouterPayload {
  router_id: string;
  intent_id: string;
  router_name?: string;
  router_desc?: string;
  validation_step_order?: number;
  stream_code?: string;
  biz_cls_cd?: string;
  dtl_cls_cd?: string;
  flow_design?: string | FlowDesign;
  version?: string;
  steps: any[];
  is_save: boolean;
}

export interface CheckIntentResponse {
  is_used: boolean;
  router_id: string | null;
  router_name: string | null;
}

export interface StepResult {
  stepOrder: number;
  stepName: string;
  status: 'SUCCESS' | 'SKIPPED' | 'FAILED' | 'PENDING' | 'RUNNING' | 'ERROR';
  durationMs: number;
  responseSize: number;
  response?: any;
  error?: any;
}

export interface ExecuteByStepResponse {
  status: 'SUCCESS' | 'FAILED' | 'RUNNING';
  routerId: string;
  executionId: string;
  totalSteps: number;
  completedSteps: number;
  finalResponse: any;
  stepResults: StepResult[];
  failedAtStep: number | null;
  error: any | null;
}

export interface ExecuteByStepRequest {
  header: {
    programNr: string;
    tenId: string;
    ofcId: string;
    ofcCd: string;
    usrId: string;
  };
  ChatbotRequestDto: {
    bizType: string;
    bizKey: string;
    bizModule: string;
    obj03: string;
    obj05: string;
  };
  router_payload: SaveDeployRouterPayload;
}
