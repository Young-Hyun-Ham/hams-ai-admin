'use client';

// [인수인계 메모]
// - 역할: 상태(draft/in-progress/completed/done) 필터 Chip + 메뉴.
// - API 연동 시: 필터 변경(setFilter) 시 서버 목록 재조회 트리거로 연결.
// - 유의: 메뉴 열림 상태(anchorEl)와 클릭 이벤트 버블링 제어.
// - 접근성: 메뉴키보드 탐색/포커스 관리(MUI 기본 제공), aria 속성 검토.

import {
  Box,
  Checkbox,
  Divider,
  Typography,
  Menu,
  Button,
  MenuItem,
} from '@mui/material';
import { ArrowDropDown } from '@mui/icons-material';
import {
  useState,
  useMemo,
  useCallback,
  type Dispatch,
  type SetStateAction,
} from 'react';

import { COLORS } from '@/lib/theme';
import {
  MODULE_STATUS_OPTIONS,
  MODULE_STATUS_LABEL,
  MODULE_STATUS_CHIP_COLOR,
  type ModuleStatus,
} from '@/lib/constants/module-status';
import { ChunkProps } from '@/lib/types/chunkImage';
import { useModuleStore } from '@/app/knowledge/chunks/utils/moduleStoreChunkImage';

export default function FilterChipMenu({
  filter,
  setFilter,
}: {
  filter: string[];
  setFilter: Dispatch<SetStateAction<string[]>>;
}) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const chunks = useModuleStore((s) => s.chunks);
  const statusCounts: Record<ModuleStatus, number> = useMemo(
    () => ({
      INI: chunks.filter((c) => c.status === 'INI').length,
      EDT: chunks.filter((c) => c.status === 'EDT').length,
      EMB: chunks.filter((c) => c.status === 'EMB').length,
    }),
    [chunks],
  );

  const menuLabel = useMemo(() => {
    const count = filter.length;
    if (count === 0) return 'None';
    if (count === MODULE_STATUS_OPTIONS.length) return 'All Status';
    const first = filter[0] as ModuleStatus | undefined;
    const firstLabel = first ? MODULE_STATUS_LABEL[first] : '';
    if (count === 1) return firstLabel;
    return `${firstLabel} +${count - 1}`;
  }, [filter]);

  const handleTriggerClick = useCallback(
    (e: React.MouseEvent) => {
      if (open) {
        setAnchorEl(null);
      } else {
        setAnchorEl(e.currentTarget as HTMLElement);
      }
    },
    [open],
  );

  const handleMenuClose = useCallback(() => setAnchorEl(null), []);

  const handleToggleAll = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setFilter((prev) =>
        prev.length === MODULE_STATUS_OPTIONS.length
          ? []
          : MODULE_STATUS_OPTIONS.map((o) => o.value),
      );
    },
    [setFilter],
  );

  const handleToggleOption = useCallback(
    (value: string) => (e: React.MouseEvent) => {
      e.stopPropagation();
      setFilter((prev) =>
        prev.includes(value)
          ? prev.filter((f) => f !== value)
          : [...prev, value],
      );
    },
    [setFilter],
  );

  return (
    <>
      <Box
        display={'flex'}
        alignItems={'center'}
        gap={0.5}
        border={1}
        borderColor={'rgba(0, 0, 0, 0.42)'}
        borderRadius={2}
        p={'3px 4px 3px 8px'}
        ml={1}
        sx={{
          cursor: 'pointer',
          backgroundColor:
            filter.length === 0 ||
            filter.length === MODULE_STATUS_OPTIONS.length
              ? 'white'
              : COLORS.indigo[900],
        }}
        color={
          filter.length === 0 || filter.length === MODULE_STATUS_OPTIONS.length
            ? 'rgba(0, 0, 0, 0.87)'
            : 'white'
        }
        onClick={handleTriggerClick}
      >
        <Typography lineHeight={1} fontSize={12}>
          {menuLabel}
        </Typography>
        <ArrowDropDown sx={{ fontSize: 16 }} />
      </Box>

      <Menu
        open={open}
        anchorEl={anchorEl}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: '8px',
              minWidth: '200px',
              backgroundColor: 'white',
              boxShadow:
                '0 1px 5px 0 rgba(0, 0, 0, 0.12), 0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 3px 1px -2px rgba(0, 0, 0, 0.20)',
            },
          },
          list: { disablePadding: true },
        }}
      >
        <MenuItem
          onMouseDown={(e) => {
            e.preventDefault();
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleToggleAll(e);
          }}
        >
          <Checkbox
            size="small"
            checked={filter.length === MODULE_STATUS_OPTIONS.length}
          />
          <Typography fontSize={13}>All Status</Typography>
        </MenuItem>
        <Divider />
        {MODULE_STATUS_OPTIONS.map(({ value }) => (
          <MenuItem key={value} onClick={handleToggleOption(value)}>
            <Checkbox size="small" checked={filter.includes(value)} />
            <Typography fontSize={13} flex={1}>
              {MODULE_STATUS_LABEL[value]}
            </Typography>
            <Typography
              fontSize={12}
              px={1}
              py={0.5}
              lineHeight={1}
              borderRadius={1}
              bgcolor={MODULE_STATUS_CHIP_COLOR[value]}
            >
              {statusCounts[value as ChunkProps['status']]}
            </Typography>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
