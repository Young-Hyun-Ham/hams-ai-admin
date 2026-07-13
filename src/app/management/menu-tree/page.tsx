// app/tree-data/page.tsx
'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Box, Stack, Typography, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import MenuTreeGrid, { MenuTreeGridRef } from './components/MenuTreeGrid';
import { TreeMenu } from './types/types';

import { batchUpdateMenuAdmin, getMenus } from '@/lib/api/services/menuService';
import { MenuAdmin, MenuChangeSet } from '@/lib/types/menu';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';
import { useTranslation } from 'react-i18next';

export default function TreeDataPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<TreeMenu[] | null>(null);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<MenuTreeGridRef>(null);
  const [totalRows, setTotalRows] = useState(0);
  const { showSnackbar, showConfirm } = useAlert();
  const [hasUnsaved, setHasUnsaved] = useState<boolean>(false);

  // Update total rows whenever data changes
  useEffect(() => {
    if (gridRef.current) {
      setTotalRows(gridRef.current.getRowData().length);
    }
  }, [data]);

  const mapMenuWithLevel = (data: MenuAdmin[]): Map<string, number> => {
    const map = new Map<string, MenuAdmin>();
    const levelMap = new Map<string, number>();

    // build lookup map (NO level here)
    data.forEach((item) => {
      map.set(item.menu_id, item);
    });

    const getLevel = (item: MenuAdmin): number => {
      // cached
      if (levelMap.has(item.menu_id)) {
        return levelMap.get(item.menu_id)!;
      }

      // root
      if (!item.par_menu_id) {
        levelMap.set(item.menu_id, 0);
        return 0;
      }

      const parent = map.get(item.par_menu_id);
      if (!parent) {
        levelMap.set(item.menu_id, 0);
        return 0;
      }

      const level = getLevel(parent) + 1;
      levelMap.set(item.menu_id, level);
      return level;
    };

    data.forEach((item) => getLevel(item));

    return levelMap;
  };

  const mapMenuItemsToMenus = (items: MenuAdmin[]): TreeMenu[] => {
    const levelMap = mapMenuWithLevel(items);

    return items.map<TreeMenu>((item) => ({
      id: item.menu_id,
      name: item.menu_nm,
      type: item.menu_tp_cd === 'P' ? 'P' : 'G',
      level: levelMap.get(item.menu_id) ?? 0,
      parentId: item.par_menu_id,
      order: item.menu_dsp_ord,
      isExpanded: item.menu_tp_cd === 'P' ? undefined : false,
      isChanged: false,
      isActive: item.use_yn == 'Y' ? 'Y' : 'N',
      pgmId: item.pgm_id,
      pgmNm: item.pgm_nm,
      dataType: 'M',
      pgm: item.pgm_id
        ? {
            id: item.pgm_id,
            name: item.pgm_nm,
          }
        : undefined,
    }));
  };

  const mapMenuToMenuAdmin = (menus: TreeMenu[]): MenuAdmin[] => {
    return menus.map<MenuAdmin>((menu) => ({
      menu_id: menu.id,
      par_menu_id: menu.parentId,
      menu_nm: menu.name,
      menu_tp_cd: menu.type,
      menu_dsp_ord: menu.order,
      use_yn: menu.isActive,
      pgm_id: menu.pgmId ?? null,
    }));
  };

  const buildOrderedMenu = (menus: MenuAdmin[]): MenuAdmin[] => {
    const childrenMap = new Map<string | null, MenuAdmin[]>();

    // Group by parentId
    menus.forEach((menu) => {
      const key = menu.par_menu_id ?? null;
      if (!childrenMap.has(key)) {
        childrenMap.set(key, []);
      }
      childrenMap.get(key)!.push(menu);
    });

    // Sort each sibling group by order
    childrenMap.forEach((list) => {
      list.sort((a, b) => a.menu_dsp_ord - b.menu_dsp_ord);
    });

    const result: MenuAdmin[] = [];

    const dfs = (parentId: string | null) => {
      const children = childrenMap.get(parentId) ?? [];
      for (const child of children) {
        result.push(child);
        dfs(child.menu_id);
      }
    };

    // Start from root
    dfs(null);

    return result;
  };

  const loadOnce = useRef(false);

  const fetchDataMenuAdmin = async () => {
    const res = (await getMenus()) as MenuAdmin[];
    const order = buildOrderedMenu(res);
    const data = mapMenuItemsToMenus(order);

    setData(data);
  };

  useEffect(() => {
    if (loadOnce.current) return;
    loadOnce.current = true;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        if (mounted) {
          await fetchDataMenuAdmin();
        }
      } catch (err) {
        console.error('Fail to fetch data for Menu Management: ', err);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Button Handlers
  const handleAddGroup = () => gridRef.current?.handleAddRow('G');
  const handleAddProgram = () => gridRef.current?.handleAddRow('P');

  const handleDeleteRowById = async (data: TreeMenu) => {
    const id = data.id;
    if (gridRef.current) {
      const rowData = gridRef.current.getRowData();
      const row = rowData.find((r: any) => r.id === id);
      if (row) {
        const confirmed = await showConfirm(
          t(
            `Delete ${row.name ? row.name : ''} ${row.type === 'G' ? 'Group' : 'Program'}`,
          ),
          t(
            `Are you sure you want to delete this ${row.type === 'G' ? 'group' : 'program'}?`,
          ),
          'Delete',
        );
        if (confirmed) {
          gridRef.current.handleDeleteRows([row.id]);

          showSnackbar('success', t('Rows deleted successfully'));
        }
      }
    }
  };

  const onRowDataChange = useCallback((rowData: TreeMenu[]) => {
    if (!gridRef.current) {
      setHasUnsaved(false);
      return;
    }
    setTotalRows(rowData.length);

    const changedRows = gridRef.current.getChangedRows();
    const deletedIds = gridRef.current.getDeletedIds();

    setHasUnsaved(changedRows.length > 0 || deletedIds.length > 0);
  }, []);

  const handleSave = async () => {
    if (!gridRef.current) return;
    try {
      setLoading(true);
      const changedRows = gridRef.current.getChangedRows();
      const deletedIds = gridRef.current.getDeletedIds();
      const newRowIds = gridRef.current.getNewRowIds();

      const create: TreeMenu[] = [];
      const update: TreeMenu[] = [];

      changedRows.forEach((item: TreeMenu) => {
        if (newRowIds.has(item.id)) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { isNew, isExpanded, ...rest } = item;
          create.push(rest as TreeMenu);
        } else {
          // Modified existing row
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { isNew, isExpanded, ...rest } = item;
          update.push(rest as TreeMenu);
        }
      });

      // Check if there are any changes
      if (
        create.length === 0 &&
        update.length === 0 &&
        deletedIds.length === 0
      ) {
        showSnackbar('info', t('No changes to save'));
        return;
      }

      const payload: MenuChangeSet = {
        create: mapMenuToMenuAdmin(create),
        update: mapMenuToMenuAdmin(update),
        delete_ids: deletedIds,
      };

      await batchUpdateMenuAdmin(payload);
      gridRef.current.setDeletedIds([]);
      await fetchDataMenuAdmin();
      showSnackbar('success', t('Save successfully!'));
    } catch (err) {
      console.error('Save error: ', err);
      showSnackbar('error', t('Save Error!'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <SectionArea gap={0}>
        <Box
          sx={{
            p: 0.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Stack direction="row" spacing={1} alignItems="baseline">
            <Typography variant="subtitle1" component="h1" fontWeight="bold">
              {t('Menus')}
              <Box component="span">({totalRows})</Box>
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2}>
            <Button
              variant="text"
              startIcon={<AddIcon />}
              onClick={handleAddGroup}
              data-keep-grid-focus="true"
              sx={{ fontWeight: 500, textTransform: 'uppercase' }}
            >
              {t('Add Group')}
            </Button>
            <Button
              variant="text"
              startIcon={<AddIcon />}
              onClick={handleAddProgram}
              data-keep-grid-focus="true"
              sx={{ fontWeight: 500, textTransform: 'uppercase' }}
            >
              {t('Add Program')}
            </Button>
          </Stack>
        </Box>

        <Divider />

        <Box
          sx={{
            p: 0,
            width: '100%',
            flex: 1,
            minHeight: 0,
          }}
        >
          <MenuTreeGrid
            ref={gridRef}
            initialData={data || []}
            onError={(msg) => showSnackbar('error', t(msg))}
            onDeleteRaw={handleDeleteRowById}
            onRowDataChange={(rowData) => onRowDataChange(rowData)}
            dataType="M"
            height="100%"
          />
        </Box>
      </SectionArea>

      <FooterArea>
        <Button variant="contained" onClick={handleSave} disabled={!hasUnsaved}>
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
