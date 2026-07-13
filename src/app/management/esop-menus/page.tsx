// app/tree-data/page.tsx
'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Button, Box, Typography, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';

import MenuTreeGrid, {
  MenuTreeGridRef,
} from '../menu-tree/components/MenuTreeGrid';
import { TreeMenu } from '../menu-tree/types/types';

import { batchUpdateMenus, getMenus } from '@/lib/api/services/menuEsopService';
import { EsopMenu, MenuBatchRequest } from '@/lib/types/esopMenu';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';

export default function TreeDataPage() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm } = useAlert();
  const [data, setData] = useState<TreeMenu[] | null>(null);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<MenuTreeGridRef>(null);
  const [totalRows, setTotalRows] = useState(0);
  const [isChanged, setIsChanged] = useState(false);

  // MUI State
  // Update total rows whenever data changes
  useEffect(() => {
    if (gridRef.current) {
      setTotalRows(gridRef.current.getRowData().length);
    }
  }, [data]);

  const mapMenuWithLevel = (data: EsopMenu[]): Map<string, number> => {
    const map = new Map<string, EsopMenu>();
    const levelMap = new Map<string, number>();

    // build lookup map (NO level here)
    data.forEach((item) => {
      map.set(item.hiera_id, item);
    });

    const getLevel = (item: EsopMenu): number => {
      // cached
      if (levelMap.has(item.hiera_id)) {
        return levelMap.get(item.hiera_id)!;
      }

      // root
      if (!item.par_hiera_id) {
        levelMap.set(item.hiera_id, 0);
        return 0;
      }

      const parent = map.get(item.par_hiera_id);
      if (!parent) {
        levelMap.set(item.hiera_id, 0);
        return 0;
      }

      const level = getLevel(parent) + 1;
      levelMap.set(item.hiera_id, level);
      return level;
    };

    data.forEach((item) => getLevel(item));

    return levelMap;
  };

  const mapMenuItemsToMenus = (items: EsopMenu[]): TreeMenu[] => {
    const levelMap = mapMenuWithLevel(items);

    return items.map<TreeMenu>((item) => ({
      id: item.hiera_id,
      name: item.hiera_menu_nm,
      type: item.menu_tp_cd === 'P' ? 'P' : 'G',
      level: levelMap.get(item.hiera_id) ?? 0,
      parentId: item.par_hiera_id,
      order: item.hiera_dsp_ord_nr,
      isExpanded: item.menu_tp_cd === 'P' ? undefined : false,
      isChanged: false,
      isActive: item.use_yn,
      pgmId: item.pgm_id,
      pgmNm: item.pgm_nm,
      pgmTcd: item.pgm_tcd,
      dataType: item.hiera_tp_cd,
      pgm: item.pgm_id
        ? {
            id: item.pgm_id,
            name: item.pgm_nm,
          }
        : undefined,
    }));
  };

  const mapMenuToEsopMenu = (menus: TreeMenu[]): EsopMenu[] => {
    return menus.map<EsopMenu>((menu) => ({
      hiera_id: menu.id,
      par_hiera_id: menu.parentId,
      hiera_menu_nm: menu.name,
      menu_tp_cd: menu.type,
      hiera_dsp_ord_nr: menu.order,
      use_yn: menu.isActive,
      pgm_id: menu.pgmId,
      hiera_tp_cd: menu.dataType,
    }));
  };

  const buildOrderedMenu = (menus: EsopMenu[]): EsopMenu[] => {
    const childrenMap = new Map<string | null, EsopMenu[]>();

    // Group by parentId
    menus.forEach((menu) => {
      const key = menu.par_hiera_id ?? null;
      if (!childrenMap.has(key)) {
        childrenMap.set(key, []);
      }
      childrenMap.get(key)!.push(menu);
    });

    // Sort each sibling group by order
    childrenMap.forEach((list) => {
      list.sort((a, b) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr);
    });

    const result: EsopMenu[] = [];

    const dfs = (parentId: string | null) => {
      const children = childrenMap.get(parentId) ?? [];
      for (const child of children) {
        result.push(child);
        dfs(child.hiera_id);
      }
    };

    // Start from root
    dfs(null);

    return result;
  };

  const loadOnce = useRef(false);

  const fetchDataEsopMenu = async () => {
    const res = (await getMenus()) as EsopMenu[];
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
          await fetchDataEsopMenu();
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

  // MUI Handlers
  // Button Handlers
  const handleAddGroup = () => gridRef.current?.handleAddRow('G');

  const onRowDataChange = useCallback(async (data: TreeMenu[]) => {
    if (!gridRef.current) return;
    setTotalRows(data.length);
    const changedRows = gridRef.current.getChangedRows().length;
    const deletedIds = gridRef.current.getDeletedIds().length;
    if (changedRows > 0 || deletedIds > 0) {
      setIsChanged(true);
    } else {
      setIsChanged(false);
    }
  }, []);

  const handleDeleteRowById = (data: TreeMenu) => {
    const id = data.id;
    if (gridRef.current) {
      const rowData = gridRef.current.getRowData();
      const row = rowData.find((r: any) => r.id === id);
      if (row) {
        confirmDelete([id], row);
      }
    } else {
      confirmDelete([id], { name: '', type: 'P' });
    }
  };

  const confirmDelete = async (ids: string[], row: any) => {
    const confirmed = await showConfirm(
      t(`Delete ${row.name || ''} ${row.type === 'G' ? 'Group' : 'Program'}`),
      t(
        `Are you sure you want to delete this ${row.type === 'G' ? 'group' : 'program'}?`,
      ),
    );
    if (!confirmed) return;

    if (!gridRef.current) return;

    gridRef.current.handleDeleteRows(ids);
    showSnackbar('success', t('Rows deleted successfully'));
  };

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

      const payload: MenuBatchRequest = {
        create: mapMenuToEsopMenu(create),
        update: mapMenuToEsopMenu(update),
        delete_ids: deletedIds,
      };

      console.log('Saving data:', JSON.stringify(payload, null, 2));
      await batchUpdateMenus(payload);
      gridRef.current.setDeletedIds([]);
      await fetchDataEsopMenu();
      setIsChanged(false);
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
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />
      <SectionArea>
        <Box
          px={1.5}
          py={1}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('E-SOP Menus')}
            <Box component="span">({totalRows})</Box>
          </Typography>

          <Button
            variant="text"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleAddGroup}
            data-keep-grid-focus="true"
            sx={{ textTransform: 'uppercase', fontWeight: 500, fontSize: 12 }}
          >
            {t('Add Group')}
          </Button>
        </Box>
        <Divider />
        <MenuTreeGrid
          ref={gridRef}
          initialData={data || []}
          onError={(msg) => showSnackbar('error', msg)}
          onDeleteRaw={handleDeleteRowById}
          onRowDataChange={onRowDataChange}
          dataType="E" //e-SOP
          height="100%"
        />
      </SectionArea>

      <FooterArea>
        <Button
          variant="contained"
          onClick={handleSave}
          size="small"
          disabled={!isChanged}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
