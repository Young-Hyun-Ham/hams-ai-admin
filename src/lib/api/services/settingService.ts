import apiClient from '../apiClient';

const API_PREFIX_SETTING = '/system-configs';

/**
 * 시스템 설정값 타입 정의
 */
export interface SystemConfig {
  id?: string;
  sys_cfg_key: string;
  sys_cfg_val: string | null;
  sys_cfg_ctgy_cd: string | null;
  sys_cfg_des: string | null;
}

export interface ConfigGroup {
  ctgy: string;
  configs: SystemConfig[];
}

export interface SearchParams {
  sys_cfg_key?: string;
  sys_cfg_ctgy_cd?: string;
}

export interface SystemConfigCreate {
  sys_cfg_key: string;
  sys_cfg_val: string | null;
  sys_cfg_ctgy_cd?: string | null;
  sys_cfg_des?: string | null;
}

export interface SystemConfigUpdate {
  sys_cfg_val?: string | null;
  sys_cfg_ctgy_cd?: string | null;
  sys_cfg_des?: string | null;
}

export interface ApplyConfigsRequest {
  cfg_keys: string[] | null;
}

export interface ApplyConfigsResponse {
  message: string;
}

/**
 * 카테고리별로 그룹화된 설정값 조회
 */
const getConfigsByctgy = async (): Promise<ConfigGroup[]> => {
  const response = await apiClient.get(`${API_PREFIX_SETTING}/by-category`);
  // apiClient는 이미 response.data를 반환
  return Array.isArray(response) ? (response as ConfigGroup[]) : [];
};

/**
 * 모든 설정값 조회 (검색 파라미터 포함)
 * 백엔드는 category만 지원하므로, 나머지는 클라이언트에서 필터링 필요
 */
const getAllConfigs = async (params?: {
  category?: string;
  cfg_key?: string;
}): Promise<SystemConfig[]> => {
  const response = await apiClient.get(API_PREFIX_SETTING, {
    params: {
      category: params?.category,
      // 백엔드가 지원하지 않는 파라미터는 제외
    },
  });

  // apiClient는 이미 response.data를 반환
  // 응답 구조 처리: {configs: [...]} 또는 [...] 형태 모두 지원
  if (response) {
    if (Array.isArray(response)) {
      return response as SystemConfig[];
    }
    if (
      typeof response === 'object' &&
      'configs' in response &&
      Array.isArray(response.configs)
    ) {
      return response.configs as SystemConfig[];
    }
  }

  return [];
};

/**
 * 특정 설정값 조회
 */
const getConfigByKey = async (configKey: string): Promise<SystemConfig> => {
  return await apiClient.get(`${API_PREFIX_SETTING}/${configKey}`);
};

/**
 * 설정값 생성
 */
const createConfig = async (
  config: SystemConfigCreate,
): Promise<SystemConfig> => {
  return await apiClient.post(API_PREFIX_SETTING, config);
};

/**
 * 특정 설정값 업데이트 (PATCH)
 */
const updateConfig = async (
  configKey: string,
  updateData: SystemConfigUpdate,
): Promise<SystemConfig> => {
  return await apiClient.patch(
    `${API_PREFIX_SETTING}/${configKey}`,
    updateData,
  );
};

/**
 * 설정값 삭제
 */
const deleteConfig = async (configKey: string): Promise<void> => {
  await apiClient.delete(`${API_PREFIX_SETTING}/${configKey}`);
};

/**
 * 설정값 적용 (시스템에 반영)
 */
const applyConfigs = async (
  configKeys: string[] | null = null,
): Promise<ApplyConfigsResponse> => {
  return await apiClient.post(`${API_PREFIX_SETTING}/apply`, {
    cfg_keys: configKeys,
  });
};

/**
 * 환경 변수를 데이터베이스에 동기화
 */
const syncEnvToDatabase = async (): Promise<{
  message: string;
  synced_count: number;
}> => {
  return await apiClient.post(`${API_PREFIX_SETTING}/sync-from-env`);
};

export const settingService = {
  getConfigsByctgy,
  getAllConfigs,
  getConfigByKey,
  createConfig,
  updateConfig,
  deleteConfig,
  applyConfigs,
  syncEnvToDatabase,
};
