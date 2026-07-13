// src/types/dto.ts

export interface Field {
  field_id?: number; // Not present on creation
  field_name: string;
  data_type: string;
  default_is_mandatory: boolean;
  is_list: boolean;
  referenced_dto_id?: number;
  sequence?: number;
  description?: string;
}

export interface Dto {
  dto_id: number;
  dto_name: string;
  description: string;
  use_yn: string;
  scopes?: string;
  fields: Field[];
  cre_dt?: string;
  cre_usr_id?: string;
  upd_dt?: string;
  upd_usr_id?: string;
}

export interface PaginatedDtosResponse {
  dtos: Dto[];
  total: number;
  page?: number; // Optional as it's not in the provided response
  size?: number; // Optional as it's not in the provided response
}

export interface CreateDtoPayload {
  dto_name: string;
  description: string;
  use_yn: string;
  scopes?: string;
  fields: Field[];
}
