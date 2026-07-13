import apiClient from '../apiClient';

import { DetailCodeRes } from '@/lib/types/commonCode';
import {
  NxApiDtoResponse,
  NxDtoReq,
  SaveNxApiDtoReq,
  SchemaDto,
  SchemaRequestDto,
  SchemaResponseDto,
  ApiDtoList,
  SchemaResponseComboboxDto,
  ProgramOption,
} from '@/lib/types/apiDto';

const API_PREFIX_APIS_NX_DTO = '/api-defns/nx-dto';
const API_PREFIX_APIS_NX_DTO_FLD = '/api-defns/nx-dto-fld/';
const API_PREFIX_COMMON_CODE = '/integration';
const API_PREFIX_APIS_NX_DTO_AGENT = '/api-dto-agent/';

export const fetchDto = async (params: {
  dtoId: string;
}): Promise<NxApiDtoResponse> => {
  return apiClient.get(`${API_PREFIX_APIS_NX_DTO_FLD}${params.dtoId}`);
};

export const getDetailCodeList = async (
  intg_cd_id: string,
): Promise<DetailCodeRes[]> => {
  const requestParams = new URLSearchParams({ intg_cd_id });
  return await apiClient.get(`${API_PREFIX_COMMON_CODE}/common-code-dtl`, {
    params: requestParams,
  });
};

export const manageNxApiDtoFld = async (
  payload: SaveNxApiDtoReq,
): Promise<SaveNxApiDtoReq> => {
  const url = `${API_PREFIX_APIS_NX_DTO_FLD}${encodeURIComponent(payload.api_dto_id)}`;
  return await apiClient.post(url, payload);
};

export const createNxDto = async (payload: NxDtoReq): Promise<NxDtoReq> => {
  return await apiClient.post(`${API_PREFIX_APIS_NX_DTO}`, payload);
};

export const getListApiDtoAgent = async (
  params: SchemaRequestDto,
): Promise<SchemaResponseDto> => {
  const res = await apiClient.get<SchemaResponseDto>(
    API_PREFIX_APIS_NX_DTO_AGENT + '/get-list-dto',
    {
      params: params,
    },
  );
  const result: SchemaResponseDto = res as any;
  return result;
};

export const getListDto = async (
  program_id: string,
): Promise<SchemaResponseComboboxDto[]> => {
  const res = await apiClient.get<SchemaResponseComboboxDto[]>(
    `${API_PREFIX_APIS_NX_DTO_AGENT}/get-combobox-dto/${program_id}`,
  );

  const data = Array.isArray(res) ? res : [];
  return data;
};
