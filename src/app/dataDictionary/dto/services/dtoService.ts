// src/services/dtoService.ts
import apiClient from '../../../../lib/api/apiClient';
import { Dto, PaginatedDtosResponse, CreateDtoPayload } from '../types/dto';

// DTO 목록 필터 인터페이스
export interface DtoListFilters {
  skip: number;
  limit: number;
  tenId: string;
  stgId: string;
  dto_id?: string;
  dto_name?: string;
  description?: string;
  use_yn?: string;
}

// DTO 목록 조회
export const getDtos = (
  params: DtoListFilters,
): Promise<PaginatedDtosResponse> => {
  const requestParams: any = {
    skip: params.skip,
    limit: params.limit,
    ten_id: params.tenId,
    stg_id: params.stgId,
  };
  if (params.dto_id) requestParams.dto_id = params.dto_id;
  if (params.dto_name) requestParams.dto_name = params.dto_name;
  if (params.description) requestParams.description = params.description;
  if (params.use_yn) requestParams.use_yn = params.use_yn;
  // 서버 라우터가 ten_id, stg_id를 쿼리 파라미터로 받도록 수정 필요
  return apiClient.get('/dtos', { params: requestParams });
};

// DTO 단일 조회
export const getDto = (
  id: number,
  tenId: string,
  stgId: string,
): Promise<Dto> => {
  // 서버 라우터가 ten_id, stg_id를 쿼리 파라미터로 받도록 수정 필요
  return apiClient.get(`/dtos/${id}`, {
    params: { ten_id: tenId, stg_id: stgId },
  });
};

// DTO 생성
export const createDto = (
  data: CreateDtoPayload,
  tenId: string,
  stgId: string,
): Promise<Dto> => {
  // 서버에서 ten_id와 stg_id를 어떻게 처리하는지에 따라 수정 필요
  // 현재는 요청 본문에 포함하지 않고, 서버에서 의존성 주입 등으로 처리한다고 가정
  const body = { ...data };
  return apiClient.post('/dtos', body, {
    params: { ten_id: tenId, stg_id: stgId },
  });
};

// DTO 수정
export const updateDto = (
  id: number,
  data: Partial<Dto>,
  tenId: string,
  stgId: string,
): Promise<Dto> => {
  // 서버 라우터가 ten_id, stg_id를 쿼리 파라미터로 받도록 수정 필요
  return apiClient.put(`/dtos/${id}`, data, {
    params: { ten_id: tenId, stg_id: stgId },
  });
};

// DTO 삭제
export const deleteDto = (
  id: number,
  tenId: string,
  stgId: string,
): Promise<void> => {
  // 서버 라우터가 ten_id, stg_id를 쿼리 파라미터로 받도록 수정 필요
  return apiClient.delete(`/dtos/${id}`, {
    params: { ten_id: tenId, stg_id: stgId },
  });
};
