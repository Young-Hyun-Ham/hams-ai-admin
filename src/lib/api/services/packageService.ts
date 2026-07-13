import apiClient from '../apiClient';

const API_PREFIX_PACKAGE = '/packages';

export interface PackageInfo {
  name: string;
  pinned_version: string | null;
  current_version: string | null;
  latest_version: string | null;
  is_outdated: boolean;
}

export interface UpgradeResponse {
  status: 'OK' | 'NO_CHANGES' | 'NO_OP';
  updated_packages: string[];
}

/**
 * Python 패키지 목록 조회
 */
const fetchRequirements = async (): Promise<PackageInfo[]> => {
  const response = await apiClient.get(API_PREFIX_PACKAGE);

  // apiClient는 이미 response.data를 반환
  // 응답 구조 처리: {packages: [...]} 또는 [...] 형태 모두 지원
  if (response) {
    if (Array.isArray(response)) {
      return response as PackageInfo[];
    }
    if (
      typeof response === 'object' &&
      'packages' in response &&
      Array.isArray(response.packages)
    ) {
      return response.packages as PackageInfo[];
    }
  }

  return [];
};

/**
 * 선택한 패키지 업그레이드 (requirements.txt 수정)
 */
const upgradeRequirements = async (
  packages: string[],
): Promise<UpgradeResponse> => {
  const response = (await apiClient.post(`${API_PREFIX_PACKAGE}/upgrade`, {
    packages,
  })) as unknown as UpgradeResponse;

  // apiClient는 이미 response.data를 반환
  if (response && typeof response === 'object') {
    return response;
  }

  return {
    status: 'NO_OP',
    updated_packages: [],
  };
};

export const packageService = {
  fetchRequirements,
  upgradeRequirements,
};
