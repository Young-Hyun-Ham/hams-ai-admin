// types.ts
export type Status = 'Y' | 'N';
export type CRUDStatus = 'O' | 'I' | 'U' | 'D';
export interface Structure {
  id: string;
  typeCd: string;
  typeNm: string;
  attributesCount: number;
  status: Status;
  crudStatus: CRUDStatus;
  originalData: Omit<Structure, 'crudStatus' | 'originalData'>;
}

export interface StructureRes {
  id: string;
  type_code: string;
  type_name: string;
  attributes: number;
  status: Status;
}

export interface StructureReq {
  id: string;
  type_code: string;
  status: Status;
}

export interface StructureIdReq {
  id: string;
  new_id: string;
}

export interface Attribute {
  id: string;
  structureId: string;
  labelName: string;
  uiComponentCd: string;
  uiComponentNm: string;
  required: boolean;
  attribute_seq: number;
  columnName: string;
  status: Status;
  crudStatus: CRUDStatus;
  originalData: Omit<Attribute, 'crudStatus' | 'originalData'>;
}

export interface AttributeRes {
  structure_id: string;
  label_name: string;
  ui_component_code: string;
  ui_component_name: string;
  required: string;
  attribute_seq: number;
  column_name: string;
  status: Status;
}

export interface AttributeReq {
  structure_id: string;
  attribute_seq: number;
  component_code: string;
  label_name: string;
  required: string;
  column_name: string;
  status: Status;
}

export interface SaveStructureReq {
  create_structure: StructureReq[];
  update_structure: StructureReq[];
  create_attribute: AttributeReq[];
  update_attribute: AttributeReq[];
}
