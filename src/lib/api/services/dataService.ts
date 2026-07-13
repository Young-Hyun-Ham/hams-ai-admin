import apiClient from '../apiClient';

import { StructureRes, DataListResponse, DataItemRes } from '@/lib/types/data';

const API_PREFIX_STRUCTURE = '/structures';
const API_PREFIX_DATA = '/data-mgt';

const getStructureList = async (): Promise<StructureRes[]> => {
  return apiClient.get(API_PREFIX_STRUCTURE);
};

const getDataList = async (
  strm_cd: string,
  mod_cd: string,
  pgm_id: string,
  struc_defn_cd: string,
  pgm_nm: string, // Search term
  skip: number,
  limit: number,
): Promise<DataListResponse> => {
  const cleanParam = (val: string | undefined | null) => {
    if (val === 'all' || val === '' || val === null || val === undefined) {
      return undefined;
    }
    return val;
  };

  const requestParams = {
    strm_cd: cleanParam(strm_cd),
    mod_cd: cleanParam(mod_cd),
    pgm_id: cleanParam(pgm_id),
    struc_defn_cd: cleanParam(struc_defn_cd),
    pgm_nm: pgm_nm,
    skip: skip,
    limit: limit,
  };

  return apiClient.get(`${API_PREFIX_DATA}/get-list`, {
    params: requestParams,
  });
};

const getProgramList = async (
  stream: string,
  module: string,
): Promise<void> => {
  return apiClient.get(`${API_PREFIX_DATA}/pgm-info`, {
    params: {
      stream: stream,
      module: module,
    },
  });
};

const creUpdDataList = async (data: DataItemRes[]): Promise<void> => {
  return apiClient.post(`${API_PREFIX_DATA}/upsert`, data);
};

const deleteDataList = async (id: string, seq: number): Promise<void> => {
  return apiClient.delete(`${API_PREFIX_DATA}/delete`, {
    params: {
      id: id,
      seq: seq,
    },
  });
};

export const dataService = {
  getStructureList,
  getDataList,
  creUpdDataList,
  deleteDataList,
  getProgramList,
};
