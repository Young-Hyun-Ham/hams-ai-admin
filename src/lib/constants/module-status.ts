import { COLORS } from '@/lib/constants/color';

export const MODULE_STATUS_OPTIONS = [
  { value: 'INI', label: 'Initial (초안)' },
  { value: 'EDT', label: 'Edited (수정 완료)' },
  { value: 'EMB', label: 'Embedded (임베딩 완료)' },
] as const;

export type ModuleStatus = (typeof MODULE_STATUS_OPTIONS)[number]['value'];

export const MODULE_STATUS_LABEL: Record<ModuleStatus, string> =
  MODULE_STATUS_OPTIONS.reduce(
    (acc, cur) => {
      acc[cur.value] = cur.label;
      return acc;
    },
    {} as Record<ModuleStatus, string>,
  );

export const MODULE_STATUS_CHIP_COLOR: Record<ModuleStatus, string> = {
  INI: COLORS.grey[300],
  EDT: COLORS.cyan[100],
  EMB: COLORS.green.A100,
};

// 타입 호환 보조가 필요한 경우, 각 사용 파일에서 ModuleStatus를 사용하세요.
