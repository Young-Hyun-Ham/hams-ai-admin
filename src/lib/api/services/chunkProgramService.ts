import apiClient from '../apiClient';

import {
  ChunkProgram,
  ChunkProgramRespone,
  FilterState,
  ApiListChunkProgramResponse,
} from '@/lib/types/chunkProgram';

const API_PREFIX_CHUNK = '/ui-pgm';
const API_PREFIX_COMMON = '/integration';

// 1. DATA MAPPER
const mapApiToUi = (item: ChunkProgramRespone): ChunkProgram => ({
  pgmId: item.pgm_id,
  pgmNm: item.pgm_nm,
  pgmTcd: item.pgm_tcd,
  strmCd: item.strm_cd,
  modCd: item.mod_cd,
  pgmDes: item.pgm_des,
  isFlag: 'I',
});
const mapUiToApi = (item: ChunkProgram): ChunkProgramRespone => ({
  pgm_id: item.pgmId,
  pgm_nm: item.pgmNm,
  pgm_tcd: item.pgmTcd || '',
  strm_cd: item.strmCd,
  mod_cd: item.modCd,
  pgm_des: item.pgmDes || '',
});

// 2. SERVICE FUNCTION
const getListChunkProgram = async (
  filters?: FilterState,
  page = 0,
  pageSize = 0,
): Promise<{ items: ChunkProgram[]; total: number }> => {
  const requestParams = new URLSearchParams({
    skip: (page * pageSize).toString(),
    limit: pageSize.toString(),
  });

  if (filters?.search) {
    requestParams.append('pgm_nm', filters.search);
  }

  const response = await apiClient.get<ApiListChunkProgramResponse>(
    API_PREFIX_CHUNK,
    {
      params: requestParams,
    },
  );

  const data = response.data ? response.data : (response as any);
  const rawItems = data.items || [];
  return {
    items: rawItems.map(mapApiToUi),
    total: data.total || rawItems.length,
  };
};

const saveChunkProgram = async (currentRowData: ChunkProgram[]) => {
  // 1. CREATE: isFlag === 'C'
  const createList = currentRowData
    .filter((item) => item.isFlag === 'C')
    .map(mapUiToApi);

  // 2. UPDATE: isFlag === 'U'
  const updateList = currentRowData
    .filter((item) => item.isFlag === 'U')
    .map(mapUiToApi);

  const payload = {
    create: createList,
    update: updateList,
  };

  if (createList.length === 0 && updateList.length === 0) {
    return Promise.resolve({ message: 'No changes' });
  }

  return apiClient.post(`${API_PREFIX_CHUNK}/manage-chunk-program`, payload);
};

const deleteChunkProgram = async (pgmId: string) => {
  return apiClient.delete(`${API_PREFIX_CHUNK}/delete`, {
    params: {
      pgm_id: pgmId,
    },
  });
};

export const chunkProgramService = {
  getListChunkProgram,
  saveChunkProgram,
  deleteChunkProgram,
};
