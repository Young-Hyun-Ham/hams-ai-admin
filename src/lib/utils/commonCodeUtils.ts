import { intentService } from '../api/services/intentService';
import { useCommonCodeStore } from '../store/commonCodeStore';
import { Option } from '../types/chunk';
import { MasterData } from '../types/commonCode';

export async function getCommonOptions(
  code: string,
): Promise<MasterData | null> {
  const store = useCommonCodeStore.getState();
  if (!store.cache[code]) {
    return await store.fetchData(code);
  }

  return useCommonCodeStore.getState().cache[code];
}

const uniqueByPgmFirst = <T extends { value: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const item of items) {
    if (!seen.has(item.value)) {
      seen.add(item.value);
      result.push(item);
    }
  }

  return result;
};

export async function fetchBizkeyProgram(
  strmCd?: string,
  modCd?: string,
  isAll?: boolean,
  isUnique?: boolean,
): Promise<Option[]> {
  try {
    const res = await intentService.getBizKeyProgram(strmCd, modCd);
    let data = [
      ...res.map((x) => ({
        label: x.pgm_nm,
        value: x.pgm_id,
        code: x.pgm_tcd,
      })),
    ];
    if (isAll) {
      data.unshift({ label: 'All', value: 'all', code: '' });
    }
    if (isUnique) {
      data = uniqueByPgmFirst(data);
    }
    return data;
  } catch {
    return [];
  }
}
