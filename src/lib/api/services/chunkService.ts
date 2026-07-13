import apiClient from '../apiClient';

import {
  ApiResponseConstant,
  ChunkCardReq,
  ChunkEmbedReq,
  ChunkInfoRes,
  ChunkListReqOrder,
  ChunkListRes,
  ChunkProps,
  ChunkSaveRes,
  ModuleFilter,
  ModuleMenuTreeItemProps,
  EsopMenuTreeItemProps,
  ModuleTableProps,
  OriginalFile,
  ReponseMessage,
} from '@/lib/types/chunk';

const API_PREFIX_CHUNK = '/chunk';
const API_PREFIX_FILE = '/files';
const API_PREFIX_CHUNK_MENU_ESOP = '/files-upload';

const getConstant = async (id: string): Promise<ApiResponseConstant[]> => {
  return apiClient.get(API_PREFIX_CHUNK + '/common-code/' + id);
};

const getListChunk = async (
  filters?: ModuleFilter,
): Promise<{ chunkList: ModuleTableProps[]; total: number }> => {
  const requestParams = new URLSearchParams({});
  if (filters?.stream) requestParams.append('stream_code', filters.stream);
  if (filters?.module && filters.module !== 'all')
    requestParams.append('module_code', filters.module);
  if (filters?.type && filters.type !== 'all')
    requestParams.append('type_code', filters.type);
  if (filters?.category && filters.category !== 'all')
    requestParams.append('category_code', filters.category);
  if (filters?.skip) requestParams.append('skip', filters.skip.toString());
  if (filters?.limit) requestParams.append('limit', filters.limit.toString());
  if (filters?.search && filters.search !== '')
    requestParams.append('search_item', filters.search);
  return apiClient.get(API_PREFIX_CHUNK + '/file-info', {
    params: requestParams,
  });
};

const getMenuTree = async (
  id: string | undefined,
): Promise<ModuleMenuTreeItemProps[]> => {
  return apiClient.get(API_PREFIX_CHUNK + '/menu-elem/' + id);
};

const getMenuTreeEsop = async (): Promise<EsopMenuTreeItemProps[]> => {
  return apiClient.get(API_PREFIX_CHUNK_MENU_ESOP + '/chunk_esop_menu');
};

const getChunkCard = async (params: {
  elementId: string;
  docuFilId: string;
}): Promise<ChunkListRes[]> => {
  const requestParams = new URLSearchParams({
    elem_id: params.elementId,
    docu_fil_id: params.docuFilId,
  });

  return apiClient.get(API_PREFIX_CHUNK + '/chunk-card', {
    params: requestParams,
  });
};

const getChunkCardEmbed = async (
  docuFilId: string | undefined,
): Promise<ChunkListRes[]> => {
  return apiClient.get(API_PREFIX_CHUNK + '/chunk-embed/' + docuFilId);
};

const getSelectedDocuFile = async (id: string): Promise<ModuleTableProps[]> => {
  return apiClient.get(API_PREFIX_CHUNK + '/chunk-file/' + id);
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
  return apiClient.post(API_PREFIX_CHUNK + '/chunk-card', data);
};

const deleteChunkCard = async (
  delete_chunk: ChunkCardReq,
  idParam: string,
): Promise<void> => {
  const requestParams = new URLSearchParams({
    document_file_id: idParam,
    element_id: delete_chunk.elem_id,
    chnk_id: delete_chunk.chnk_id,
    strm_cd: delete_chunk.strm_cd,
    mod_cd: delete_chunk.mod_cd,
  });
  return apiClient.delete(API_PREFIX_CHUNK + '/delete-chunk-card', {
    params: requestParams,
  });
};

const updChunkCardOrder = async (data: ChunkListReqOrder[]): Promise<void> => {
  return apiClient.post(API_PREFIX_CHUNK + '/card-order', data);
};

const embedingChunkCard = async (
  data: ChunkEmbedReq[],
): Promise<ReponseMessage> => {
  return apiClient.post(API_PREFIX_CHUNK + '/embed', data);
};

/**
 * Get document viewer URL by docuFilId.
 * TODO: Replace endpoint with actual API when ready.
 */
const getDocViewerUrlByDocuFilId = async (
  docuFilId: string,
): Promise<OriginalFile> => {
  return getOriginalFile('original', docuFilId);
};

/**
 * Get chunk info (position, bboxes, text) by chnkId.
 * TODO: Replace endpoint with actual API when ready.
 */
const getChunkInfoByChnkId = async (chnkId: string): Promise<ChunkInfoRes> => {
  return apiClient.get(API_PREFIX_CHUNK + '/chunk-info/' + chnkId);
};

export const chunkService = {
  getListChunk: getListChunk,
  getConstant: getConstant,
  getMenuTree: getMenuTree,
  getMenuTreeEsop: getMenuTreeEsop,
  getChunkCard: getChunkCard,
  getChunkCardEmbed: getChunkCardEmbed,
  getSelectedDocuFile: getSelectedDocuFile,
  creUpdChunkCard: creUpdChunkCard,
  deleteChunkCard: deleteChunkCard,
  updChunkCardOrder: updChunkCardOrder,
  embedingChunkCard: embedingChunkCard,
  getOriginalFile: getOriginalFile,
  getDocViewerUrlByDocuFilId: getDocViewerUrlByDocuFilId,
  getChunkInfoByChnkId: getChunkInfoByChnkId,
};
