import apiClient from '../apiClient';

import { RoleMasterTable } from '@/lib/types/roleMaster';

const API_PREFIX = '/role-master';

const getRoleMasterPrompt = async (
  roleMasterId: string,
): Promise<RoleMasterTable[]> => {
  const requestParams = new URLSearchParams();
  requestParams.set('id', roleMasterId);
  const res = await apiClient.get(API_PREFIX, {
    params: requestParams,
  });
  const data = Array.isArray(res) ? res : (res?.data ?? []);
  return data;
};

export const roleMasterService = {
  getRoleMasterPrompt,
};
