import apiClient from '../apiClient';

import {
  VisualizationDataRes,
  GraphChangesReq,
  ChnkBBoxInfo,
} from '@/lib/types/graph';

const API_PREFIX = '/graph-editor';

/**
 * Fetch graph visualization data from the backend.
 * This endpoint returns nodes and edges in a format suitable for visualization.
 */
const getVisualizationData = async (params?: {
  node_label?: string;
  edge_label?: string;
  limit?: number;
}): Promise<VisualizationDataRes> => {
  const res = await apiClient.get<VisualizationDataRes>(
    `${API_PREFIX}/visualization`,
    { params },
  );
  return res as any; // apiClient.get might return the data directly or a response object depending on config
};

const getChunkBboxInfo = async (
  docuFilId: string,
  chnkId: string,
): Promise<ChnkBBoxInfo> => {
  return apiClient.get(`${API_PREFIX}/chunkbbox/${docuFilId}/${chnkId}`);
};

/**
 * Save local graph changes (added/modified/deleted nodes and edges) to the backend.
 * TODO: User will replace or refine this batch endpoint when ready.
 */
const saveGraphChanges = async (changes: GraphChangesReq): Promise<void> => {
  return apiClient.post(`${API_PREFIX}/save-changes`, changes);
};

export const graphService = {
  getVisualizationData,
  saveGraphChanges,
  getChunkBboxInfo,
};
