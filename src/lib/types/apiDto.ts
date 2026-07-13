// src/lib/types/apiDto.ts

import { number } from 'motion/react';

/** Child field definition within an Object or Array DTO */
interface ApiDtoFieldChild {
  child_fld_id: string;
  child_fld_nm: string;
  child_fld_des: string | null;
  child_fld_mand: 'Y' | 'N';
  child_fld_type: 'String' | 'Number' | 'Date' | 'Boolean';
  isFlag: string;
}

/** Field definition at the root DTO level */
interface ApiDtoField {
  fld_id: string;
  fld_nm: string;
  fld_desc: string | null;
  fld_mand: 'Y' | 'N';
  fld_type: 'Object' | 'Array' | 'String' | 'Number' | 'Date' | 'Boolean';
  child_dto_id: string | null;
  child_dto_nm: string | null;
  child_fields?: ApiDtoFieldChild[];
  isFlag: string;
}

/** Root DTO object definition */
interface ApiDto {
  api_defn_id: string;
  api_dto_id: string;
  api_dto_nm: string;
  api_dto_des: string | null;
  isFlag: string;
  fields: ApiDtoField[];
}

/** Optional: field rows mapped for UI DataGrid (primitive fields) */
interface DetailRow {
  id: string;
  field: string;
  type: string;
  stdField: string;
  matchedWord: string;
  desc: string;
  mandatory: boolean;
  apiDtoRef: string;
  isFlag?: 'C' | 'U' | 'I';
}

/** Optional: child rows mapped for Object/Array DTOs */
interface ChildFieldRow {
  id: string;
  field: string;
  type: string;
  desc: string;
  mandatory: boolean;
  stdField?: string;
  matchedWord?: string;
  __isNew?: boolean;
  isFlag?: 'C' | 'U' | 'I';
}

/** Optional: used for popover dto selection */
interface DtoOption {
  name: string;
  isList?: boolean;
  desc: string;
  isNew?: boolean;
  __isEditing?: boolean;
  isFlag?: 'C' | 'U' | 'I';
}

interface NxApiDtoField {
  fld_id: string;
  fld_nm: string;
  fld_type: string;
  fld_desc: string | null;
  fld_mand: 'Y' | 'N';
  fld_dto_ref_id?: string;
  matched_word?: string;
  isFlag?: string;
}

interface NxApiDtoResponse {
  api_defn_id: string;
  api_dto_id: string;
  api_dto_nm: string;
  api_dto_des: string | null;
  fields: NxApiDtoField[];
}

interface NxDtoItem {
  api_defn_id: string;
  dto_id: string;
  dto_nm: string;
  dto_desc?: string;
  is_list: boolean;
}

interface NxDtoReq {
  api_defn_id: string;
  api_dto_id: string;
  api_dto_nm: string;
  api_dto_des: string;
}

interface NxApiDtoFieldReq {
  fld_id: string;
  fld_nm: string;
  fld_type: string;
  fld_desc: string;
  fld_mand: string;
  fld_dto_ref_id: string;
}

interface SaveNxApiDtoReq {
  api_defn_id: string;
  api_dto_id: string;
  api_dto_des: string;
  createNxApiDtoFld: NxApiDtoFieldReq[];
  updateNxApiDtoFld: NxApiDtoFieldReq[];
  deleteNxApiDtoFld: NxApiDtoFieldReq[];
}

interface SchemaScenario {
  prmtSetId: string;
  prmtSetName: string;
}

interface SchemaDto {
  api_defn_id: string;
  module_name: string;
  menuId: string;
  endpoint: string;
  reqDtoName: string;
  resDtoName: string;
  scenarios: SchemaScenario[];
  lcl_upd_dt?: string | null;
}

interface ApiDtoList {
  id: number;
  api_defn_id: string;
  module_name: string;
  menuId: string;
  endpoint: string;
  reqDtoName: string;
  resDtoName: string;
  scenarios: SchemaScenario[];
  scenariosSelected: string;
  updated_at?: string | null;
}

interface SchemaResponseDto {
  total: number;
  dtos: SchemaDto[];
}

interface SchemaRequestDto {
  skip: number;
  limit: number;
  program_id: string;
  dto_nm: string;
}

interface SchemaResponseComboboxDto {
  api_dto_id: string;
  api_dto_nm: string;
}

interface ProgramOption {
  value: string;
  label: string;
}

export type {
  ProgramOption,
  SchemaResponseComboboxDto,
  ApiDtoList,
  SchemaResponseDto,
  SchemaRequestDto,
  SchemaScenario,
  SchemaDto,
  ApiDto,
  ApiDtoField,
  ApiDtoFieldChild,
  DetailRow,
  ChildFieldRow,
  DtoOption,
  NxApiDtoField,
  NxApiDtoResponse,
  NxDtoItem,
  NxApiDtoFieldReq,
  SaveNxApiDtoReq,
  NxDtoReq,
};
