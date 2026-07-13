import apiClient from '../apiClient';

import { ProgramQueryParams, ProgramsDefnResponse } from '@/lib/types/program';

const API_PREFIX_PROGRAM_DEFN = '/ui-pgm';

const getUiPrograms = async (
  params?: ProgramQueryParams,
): Promise<ProgramsDefnResponse> => {
  return apiClient.get(API_PREFIX_PROGRAM_DEFN, { params });
};

export const uiProgramService = {
  getUiPrograms: getUiPrograms,
};
