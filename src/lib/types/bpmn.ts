type ModuleMenuTreeItemProps = {
  id: string;
  index: string;
  label: string;
  prcs_flow_id: string;
  children: ModuleMenuTreeItemProps[];
};

interface ModuleTableProps {
  prcs_flow_id: string;
}

interface BpmnFlowRes {
  bpmn_main_cntn: string;
}

interface BpmnFlowReq {
  prcs_src_chn_id: string;
  bpmn_main_cntn: string;
}

interface BpmnFlow {
  id: string;
  name: string;
  bpmn_main_cntn: string;
}

type ComboOption = { label: string; value: string };
type ComboOptions = {
  Attributes: ComboOption[];
  Properties: ComboOption[];
  AttributesProps: ComboOption[];
};

export type {
  ModuleMenuTreeItemProps,
  ModuleTableProps,
  BpmnFlowRes,
  BpmnFlowReq,
  BpmnFlow,
  ComboOption,
  ComboOptions,
};
