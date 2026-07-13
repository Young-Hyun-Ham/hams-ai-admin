import apiClient from '../apiClient';

import {
  ModuleChunkImageMenuTreeItemProps,
  ChunkCardReq,
  ProgramRes,
  ChunkListRes,
  ModuleTableProps,
  ChunkListReqOrder,
  ChunkEmbedReq,
} from '@/lib/types/chunkImage';
import {
  ApiResponseConstant,
  ChunkSaveRes,
  ModuleFilter,
  OriginalFile,
  ReponseMessage,
} from '@/lib/types/chunk';

const API_PREFIX_CHUNK = '/chunk';
const API_PREFIX_CHUNK_IMAGE = '/chunk-image';
const API_PREFIX_FILE = '/files';

const getConstant = async (id: string): Promise<ApiResponseConstant[]> => {
  return apiClient.get(API_PREFIX_CHUNK + '/common-code/' + id);
};

const getListChunk = async (
  filters?: ModuleFilter,
): Promise<ModuleTableProps[]> => {
  const requestParams = new URLSearchParams({});
  if (filters?.stream) requestParams.append('stream_code', filters.stream);
  if (filters?.module && filters.module !== 'all')
    requestParams.append('module_code', filters.module);
  if (filters?.type && filters.type !== 'all')
    requestParams.append('type_code', filters.type);
  if (filters?.category && filters.category !== 'all')
    requestParams.append('category_code', filters.category);
  if (filters?.search && filters.search !== '')
    requestParams.append('search_item', filters.search);
  return apiClient.get(API_PREFIX_CHUNK + '/file-info', {
    params: requestParams,
  });
};

const getChunkImageMenuTree = async (params: {
  strm_cd?: string;
  mod_cd?: string;
}): Promise<ModuleChunkImageMenuTreeItemProps[]> => {
  const requestParams = new URLSearchParams({});
  if (params?.strm_cd && params.strm_cd) {
    requestParams.append('strm_cd', params.strm_cd);
  }
  if (params?.mod_cd && params.mod_cd) {
    requestParams.append('mod_cd', params.mod_cd);
  }
  return apiClient.get(API_PREFIX_CHUNK_IMAGE + '/menus', {
    params: requestParams,
  });
};

const getChunkCard = async (params: {
  hiera_id: string;
  strm_cd?: string;
  mod_cd?: string;
}): Promise<ChunkListRes[]> => {
  const requestParams = new URLSearchParams({
    hiera_id: params.hiera_id,
  });
  if (params?.strm_cd && params.strm_cd) {
    requestParams.append('strm_cd', params.strm_cd);
  }
  if (params?.mod_cd && params.mod_cd) {
    requestParams.append('mod_cd', params.mod_cd);
  }
  return apiClient.get(API_PREFIX_CHUNK_IMAGE + '/chunk-image-card', {
    params: requestParams,
  });
};

const getChunkCardEmbed = async (params: {
  strm_cd?: string;
}): Promise<ChunkListRes[]> => {
  const requestParams = new URLSearchParams({});
  if (params?.strm_cd && params.strm_cd) {
    requestParams.append('strm_cd', params.strm_cd);
  }
  return apiClient.get(API_PREFIX_CHUNK_IMAGE + '/chunk-image-embed', {
    params: requestParams,
  });
};

const getSelectedDocuFile = async (id: string): Promise<ModuleTableProps[]> => {
  return apiClient.get(API_PREFIX_CHUNK_IMAGE + '/chunk-file/' + id);
};

const getOriginalFile = async (
  fileType: string | null,
  docuFilId: string,
): Promise<OriginalFile> => {
  const requestParams = new URLSearchParams({});

  if (fileType) requestParams.append('file_type', fileType);

  return apiClient.get(API_PREFIX_FILE + `/docu-fil-id/${docuFilId}/url`, {
    params: requestParams,
  });
};

const creUpdChunkCard = async (data: ChunkCardReq): Promise<ChunkSaveRes> => {
  return apiClient.post(API_PREFIX_CHUNK_IMAGE + '/chunk-image-card', data);
};

const deleteChunkCard = async (delete_chunk: ChunkCardReq): Promise<void> => {
  const requestParams = new URLSearchParams({
    document_file_id: delete_chunk.docu_fil_id,
    element_id: delete_chunk.elem_id,
    chnk_id: delete_chunk.chnk_id,
    strm_cd: delete_chunk.strm_cd,
    mod_cd: delete_chunk.mod_cd,
  });
  return apiClient.delete(API_PREFIX_CHUNK_IMAGE + '/delete-chunk-image-card', {
    params: requestParams,
  });
};

const updChunkCardOrder = async (data: ChunkListReqOrder[]): Promise<void> => {
  return apiClient.post(API_PREFIX_CHUNK + '/card-order', data);
};

const embedingChunkCard = async (
  data: ChunkEmbedReq[],
): Promise<ReponseMessage> => {
  return apiClient.post(API_PREFIX_CHUNK_IMAGE + '/embed', data);
};

const validationProgram = async (params: {
  pgm_id: string;
  hiera_id: string;
}): Promise<ProgramRes[]> => {
  const requestParams = new URLSearchParams({
    pgm_id: params.pgm_id,
    hiera_id: params.hiera_id,
  });

  return apiClient.get(API_PREFIX_CHUNK_IMAGE + '/validation-program', {
    params: requestParams,
  });
};

export const chunkImageService = {
  getListChunk: getListChunk,
  getConstant: getConstant,
  getChunkImageMenuTree: getChunkImageMenuTree,
  getChunkCard: getChunkCard,
  getChunkCardEmbed: getChunkCardEmbed,
  getSelectedDocuFile: getSelectedDocuFile,
  creUpdChunkCard: creUpdChunkCard,
  deleteChunkCard: deleteChunkCard,
  updChunkCardOrder: updChunkCardOrder,
  embedingChunkCard: embedingChunkCard,
  getOriginalFile: getOriginalFile,
  validationProgram: validationProgram,
};
