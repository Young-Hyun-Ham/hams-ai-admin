import React, { memo, useRef, useEffect, useState } from 'react';
import {
  Box,
  IconButton,
  TableCell,
  TableRow,
  Checkbox,
  TextField,
  Select,
  MenuItem,
  FormControl,
  Switch,
  Autocomplete,
  SelectChangeEvent,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

import { ChunkMenu } from '../../../../lib/types/chunkMenu';
import { ProgramRef } from '../../../../lib/types/program';

// 메뉴 타입 옵션
export const menuTypeOptions = ['Group', 'Program'];

interface MenuRowProps {
  menu: ChunkMenu;
  selectedMenus: string[];
  onSelectMenu: (id: string, checked: boolean) => void;
  onMenuChange: (id: string, field: keyof ChunkMenu, value: any) => void;
  onToggleExpand: (id: string) => void;
  loading: boolean;
  level: number;
  onMoveMenu: (menuId: string, direction: 'up' | 'down') => void;
  programs: ProgramRef[];
  onProgramSearchChange: (query: string) => void;
}

const MenuRow: React.FC<MenuRowProps> = ({
  menu,
  selectedMenus,
  onSelectMenu,
  onMenuChange,
  onToggleExpand,
  loading,
  level,
  onMoveMenu,
  onProgramSearchChange,
}) => {
  const [internalMenuName, setInternalMenuName] = useState(menu.hiera_menu_nm);
  const isSelected = selectedMenus.includes(menu.hiera_id);
  const paddingLeft = level * 20; // 들여쓰기 간격
  const menuNameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (menu.isNew && menuNameInputRef.current) {
      menuNameInputRef.current.focus();
    }
  }, [menu.isNew]);

  useEffect(() => {
    // 외부에서 menuName이 변경되었을 때 내부 상태를 동기화합니다.
    // (예: 'Match' 기능으로 이름이 변경될 때)
    if (menu.hiera_menu_nm !== internalMenuName) {
      setInternalMenuName(menu.hiera_menu_nm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menu.hiera_menu_nm]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInternalMenuName(e.target.value);
  };

  const handleNameBlur = () => {
    // 포커스가 해제될 때만 부모 상태를 업데이트합니다.
    if (menu.hiera_menu_nm !== internalMenuName) {
      onMenuChange(menu.hiera_id, 'hiera_menu_nm', internalMenuName);
    }
  };

  return (
    <TableRow
      key={menu.hiera_id}
      hover
      selected={isSelected}
      sx={{
        '&.Mui-selected': {
          backgroundColor: 'rgba(25, 118, 210, 0.08)',
          '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.12)' },
        },
      }}
    >
      <TableCell padding="checkbox">
        <Checkbox
          checked={isSelected}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            onSelectMenu(menu.hiera_id, e.target.checked)
          }
          disabled={loading}
        />
      </TableCell>
      <TableCell>
        <Box
          sx={{ display: 'flex', alignItems: 'center', pl: `${paddingLeft}px` }}
        >
          {menu.children && menu.children.length > 0 ? (
            <IconButton
              size="small"
              onClick={() => onToggleExpand(menu.hiera_id)}
              sx={{ mr: 1 }}
            >
              {menu.expanded ? <ExpandMoreIcon /> : <ChevronRightIcon />}
            </IconButton>
          ) : (
            <Box sx={{ width: 28, height: 28, mr: 1 }} />
          )}
          <TextField
            inputRef={menuNameInputRef}
            variant="standard"
            value={internalMenuName}
            onChange={handleNameChange}
            onBlur={handleNameBlur}
            disabled={loading || !!menu.pgm_id}
            sx={{
              '.MuiInput-underline:before': { borderBottom: 'none' },
              '.MuiInput-underline:hover:not(.Mui-disabled):before': {
                borderBottom: '1px solid rgba(0, 0, 0, 0.42)',
              },
            }}
          />
        </Box>
      </TableCell>
      <TableCell>
        <Select
          variant="standard"
          value={menu.menu_tp_cd}
          onChange={(e: SelectChangeEvent<string>) =>
            onMenuChange(menu.hiera_id, 'menu_tp_cd', e.target.value)
          }
          disabled={loading || !!menu.pgm_id}
          sx={{
            '.MuiInput-underline:before': { borderBottom: 'none' },
            '.MuiInput-underline:hover:not(.Mui-disabled):before': {
              borderBottom: '1px solid rgba(0, 0, 0, 0.42)',
            },
          }}
        >
          <MenuItem value="G">Group</MenuItem>
          {menu.menu_tp_cd == 'P' && !!menu.pgm_id && (
            <MenuItem value="P">Program</MenuItem>
          )}
        </Select>
      </TableCell>
      <TableCell align="center">
        <IconButton
          onClick={() => onMoveMenu(menu.hiera_id, 'up')}
          disabled={loading}
        >
          <ArrowUpwardIcon />
        </IconButton>
        <IconButton
          onClick={() => onMoveMenu(menu.hiera_id, 'down')}
          disabled={loading}
        >
          <ArrowDownwardIcon />
        </IconButton>
      </TableCell>
      <TableCell align="center">
        <Select
          variant="standard"
          value={menu.use_yn}
          onChange={(e: SelectChangeEvent<string>) => {
            onMenuChange(menu.hiera_id, 'use_yn', e.target.value);
          }}
          disabled={loading}
          sx={{
            '.MuiInput-underline:before': { borderBottom: 'none' },
            '.MuiInput-underline:hover:not(.M.Mui-disabled):before': {
              borderBottom: '1px solid rgba(0, 0, 0, 0.42)',
            },
          }}
        >
          <MenuItem value="Y">Active</MenuItem>
          <MenuItem value="N">Inactive</MenuItem>
        </Select>
      </TableCell>
    </TableRow>
  );
};

export default memo(MenuRow);
