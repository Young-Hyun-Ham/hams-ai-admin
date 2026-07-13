// @typescript-eslint/no-explicit-any
// @/lib/utils/Utils.ts
'use client';

// 개발 서버
// const BASE_URL_LOCAL = 'http://localhost:8082';
// const BASE_URL_DEV = 'http://202.20.84.65:8083';
// const BASE_URL_LIVE = 'http://202.20.84.65:8082';

// const API_URL = '/api/v1'; // API 기본 URL 설정

// export function getBaseUrl() {
//   let BASE_URL: string = process.env.BASE_HOST ?? BASE_URL_DEV;

//   if (BASE_URL.includes('localhost') || BASE_URL.includes('127.0.0.')) {
//     BASE_URL = BASE_URL_LOCAL;
//   } else if (BASE_URL.includes('dev')) {
//     BASE_URL = BASE_URL_DEV;
//   } else {
//     BASE_URL = BASE_URL_LIVE;
//   }
//   BASE_URL = BASE_URL_DEV;
//   return BASE_URL + API_URL;
// }

/**
 * ISO 형식의 날짜 문자열을 'YYYY-MM-DD HH:MI:SS' 형식으로 변환합니다.
 * @param {string} dateString - 변환할 날짜 문자열 (예: "2025-09-18T07:41:29.425557")
 * @returns {string} 포맷팅된 날짜 문자열 (예: "2025-09-18 07:41:29")
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function formatDateTime(dateString: any) {
  // dateString이 유효하지 않으면 빈 문자열을 반환합니다.
  if (!dateString) {
    return '';
  }

  const date = new Date(dateString);

  // 각 부분(년, 월, 일, 시, 분, 초)을 추출합니다.
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // 월은 0부터 시작하므로 +1
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  // 형식에 맞게 문자열을 조합하여 반환합니다.
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Comparator for objects with hierarchical numeric Indexs (e.g. 1.1, 1.1.1, 2.10)
 * @param a Object A
 * @param b Object B
 * @param key Property key that holds the hierarchical ID (default: "index")
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function compareObjectsByHierarchicalId<T extends Record<string, any>>(
  a: T,
  b: T,
  key: keyof T = 'index',
): number {
  const aParts = String(a[key]).split('.').map(Number);
  const bParts = String(b[key]).split('.').map(Number);

  const len = Math.max(aParts.length, bParts.length);
  for (let i = 0; i < len; i++) {
    const diff = (aParts[i] ?? 0) - (bParts[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * @param data: types: Blob, File, URL string
 * @param fileName: (Ex: 'report.pdf')
 */
export const downloadFile = (data: Blob | string, fileName: string) => {
  const url =
    typeof data === 'string' ? data : window.URL.createObjectURL(data);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  if (typeof data !== 'string') {
    window.URL.revokeObjectURL(url);
  }
};
