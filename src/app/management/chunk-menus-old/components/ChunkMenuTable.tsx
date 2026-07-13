import React, { useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  CircularProgress,
  Typography,
} from '@mui/material';

import MenuRow from './ChunkMenuRow';
import { ChunkMenu } from '../../../../lib/types/chunkMenu';
import { ProgramRef } from '../../../../lib/types/program';

interface MenuTableProps {
  menus: ChunkMenu[];
  selectedMenus: string[];
  onSelectMenu: (id: string, checked: boolean) => void;
  onSelectAll: (checked: boolean) => void;
  onMenuChange: (id: string, field: keyof ChunkMenu, value: any) => void;
  onToggleExpand: (id: string) => void;
  loading: boolean;
  onMoveMenu: (menuId: string, direction: 'up' | 'down') => void;
  programs: ProgramRef[];
  onProgramSearchChange: (query: string) => void;
}

const MenuTable: React.FC<MenuTableProps> = ({
  menus,
  selectedMenus,
  onSelectMenu,
  onSelectAll,
  onMenuChange,
  onToggleExpand,
  loading,
  onMoveMenu,
  programs,
  onProgramSearchChange,
}) => {
  const isAllSelected = useMemo(() => {
    if (menus.length === 0) return false;
    const flatMenus = (function flatten(list: ChunkMenu[]): ChunkMenu[] {
      return list.flatMap((item) => [
        item,
        ...(item.children ? flatten(item.children) : []),
      ]);
    })(menus);
    return flatMenus.every((menu) => selectedMenus.includes(menu.hiera_id));
  }, [menus, selectedMenus]);

  const renderMenuWithChildren = (
    menu: ChunkMenu,
    level: number,
  ): React.ReactNode[] => {
    const children = menu.children || [];
    return [
      <MenuRow
        key={menu.hiera_id}
        menu={menu}
        selectedMenus={selectedMenus}
        onSelectMenu={onSelectMenu}
        onMenuChange={onMenuChange}
        onToggleExpand={onToggleExpand}
        loading={loading}
        level={level}
        onMoveMenu={onMoveMenu}
        programs={programs}
        onProgramSearchChange={onProgramSearchChange}
      />,
      ...(menu.expanded
        ? children.flatMap((child: ChunkMenu) =>
            renderMenuWithChildren(child, level + 1),
          )
        : []),
    ];
  };

  return (
    <TableContainer component={Paper} sx={{ maxHeight: 'calc(100vh - 350px)' }}>
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell padding="checkbox" sx={{ width: '5%' }}>
              <Checkbox
                indeterminate={
                  selectedMenus.length > 0 &&
                  selectedMenus.length < menus.length
                }
                checked={isAllSelected}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onSelectAll(e.target.checked)
                }
                disabled={loading}
              />
            </TableCell>
            <TableCell sx={{ width: '50%' }}>Menu Name</TableCell>
            <TableCell sx={{ width: '15%' }}>타입</TableCell>
            <TableCell align="center" sx={{ width: '15%' }}>
              순서
            </TableCell>
            <TableCell align="center" sx={{ width: '15%' }}>
              사용여부
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} align="center">
                <CircularProgress />
              </TableCell>
            </TableRow>
          ) : menus.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} align="center">
                <Typography>No menus found.</Typography>
              </TableCell>
            </TableRow>
          ) : (
            menus.flatMap((menu: ChunkMenu) => renderMenuWithChildren(menu, 1))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default React.memo(MenuTable);
