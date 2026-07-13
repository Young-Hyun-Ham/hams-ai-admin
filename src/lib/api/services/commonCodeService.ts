import apiClient from '../apiClient';

import {
  MasterCodeRes,
  DetailCodeRes,
  SubDetailCodeRes,
  MasterData,
  CommonUdcInput,
  CommonUdcOutput,
} from '@/lib/types/commonCode';

const API_PREFIX_COMMON_CODE = '/integration';

const getGroupCodeList = async (
  intg_cd_id: string | null = null,
  intg_cd_nm: string | null = null,
  use_yn: string | null = null,
  intg_cd_des: string | null = null,
  skip: number,
  limit: number,
): Promise<MasterCodeRes[]> => {
  return apiClient.get(`${API_PREFIX_COMMON_CODE}/common-code`, {
    params: {
      intg_cd_id,
      intg_cd_nm,
      use_yn,
      intg_cd_des,
      skip,
      limit,
    },
  });
};

const getDetailCodeList = async (
  intg_cd_id: string,
): Promise<DetailCodeRes[]> => {
  const requestParams = new URLSearchParams({
    intg_cd_id,
  });

  return apiClient.get(`${API_PREFIX_COMMON_CODE}/common-code-dtl`, {
    params: requestParams,
  });
};

const getSubDetailCodeList = async (
  intg_cd_id: string,
  intg_cd_val_sub_cntn: string,
): Promise<SubDetailCodeRes[]> => {
  const requestParams = new URLSearchParams({
    intg_cd_id,
    intg_cd_val_cntn: intg_cd_val_sub_cntn,
  });

  return apiClient.get(`${API_PREFIX_COMMON_CODE}/common-code-sub-dtl`, {
    params: requestParams,
  });
};

const creUpdGroupCode = async (data: MasterCodeRes): Promise<void> => {
  return apiClient.post(`${API_PREFIX_COMMON_CODE}/common-code-upsert`, data);
};

const creUpdDetailCode = async (data: DetailCodeRes[]): Promise<void> => {
  return apiClient.post(
    `${API_PREFIX_COMMON_CODE}/common-code-upserts-dtl`,
    data,
  );
};

const creUpdSubDetailCode = async (data: SubDetailCodeRes[]): Promise<void> => {
  return apiClient.post(
    `${API_PREFIX_COMMON_CODE}/common-code-upserts-sub-dtl`,
    data,
  );
};

const deleteGroupCode = async (data: MasterCodeRes): Promise<void> => {
  return apiClient.delete(`${API_PREFIX_COMMON_CODE}/common-code-delete`, {
    data,
  });
};

const deleteDetailCode = async (data: DetailCodeRes): Promise<void> => {
  return apiClient.delete(`${API_PREFIX_COMMON_CODE}/common-code-delete-dtl`, {
    data,
  });
};

const deleteSubDetailCode = async (data: SubDetailCodeRes): Promise<void> => {
  return apiClient.delete(
    `${API_PREFIX_COMMON_CODE}/common-code-delete-sub-dtl`,
    {
      data,
    },
  );
};

const getDataFromCommonCode = async (code: string): Promise<MasterData> => {
  return apiClient.get(`${API_PREFIX_COMMON_CODE}/common-code/${code}`);
};

const getDataCommonUdc = async (
  data: CommonUdcInput,
): Promise<CommonUdcOutput[]> => {
  return apiClient.get('/common-udc-bizkey', {
    params: data,
  });
};

export const commonCodeService = {
  getGroupCodeList,
  getDetailCodeList,
  getSubDetailCodeList,
  creUpdGroupCode,
  creUpdDetailCode,
  creUpdSubDetailCode,
  deleteGroupCode,
  deleteDetailCode,
  deleteSubDetailCode,
  getDataFromCommonCode,
  getDataCommonUdc,
};
