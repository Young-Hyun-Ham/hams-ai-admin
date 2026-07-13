import apiClient from '../apiClient';

import {
  AttributeRes,
  SaveStructureReq,
  StructureIdReq,
  StructureRes,
} from '@/lib/types/structure';

const API_PREFIX_STRUC = '/structures';

const getStructures = async (): Promise<StructureRes[]> => {
  return apiClient.get(API_PREFIX_STRUC);
};

const getAttributes = async (id: string): Promise<AttributeRes[]> => {
  return apiClient.get(API_PREFIX_STRUC + '/attribute/' + id);
};

const saveStructures = async (
  requestBody: SaveStructureReq,
): Promise<StructureIdReq[]> => {
  return apiClient.post(API_PREFIX_STRUC + '/upsert', requestBody);
};

const deleteStructure = async (
  structure_id: string,
  attr_seq: string,
): Promise<void> => {
  const requestParams = new URLSearchParams({});
  if (attr_seq) {
    requestParams.append('attr_seq', attr_seq);
  }
  return apiClient.delete(
    API_PREFIX_STRUC + '/' + structure_id + '/' + attr_seq,
  );
};

export const structureService = {
  getStructures,
  getAttributes,
  saveStructures,
  deleteStructure,
};
