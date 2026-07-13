import apiClient from '../apiClient';

import {
  ProgramQueryParams,
  AdminProgram,
  AdminProgramsResponse,
  BatchAdminProgramsResponse,
} from '@/lib/types/program';

// API 기본 URL 설정
const API_PREFIX_PROGRAM = '/admin-pgm';

// 프로그램 목록 조회 함수
export const getPrograms = async (
  params?: ProgramQueryParams,
): Promise<AdminProgramsResponse> => {
  return apiClient.get(API_PREFIX_PROGRAM, { params });
};

// 배치 작업 (생성, 수정, 삭제)
export const savePrograms = async (batch: {
  create?: AdminProgram[];
  update?: AdminProgram[];
  delete_ids?: string[];
}): Promise<BatchAdminProgramsResponse> => {
  return apiClient.post(API_PREFIX_PROGRAM + '/upsert', batch);
};
