'use client';

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import { Button, Box, Typography, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';

import MenuTreeGrid, {
  MenuTreeGridRef,
} from '../menu-tree/components/MenuTreeGrid';
import { TreeMenu } from '../menu-tree/types/types';

import { promptTemplateService } from '@/lib/api/services/promptTemplateService';
import { MenuItem } from '@/app/management/prompt/components/Sidebar';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import { PromptGrp } from '@/lib/types/promptTemplate';

export default function PromptMenusPage() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm } = useAlert();
  const [data, setData] = useState<TreeMenu[] | null>(null);
  const [loading, setLoading] = useState(true);
  const gridRef = useRef<MenuTreeGridRef>(null);
  const [totalRows, setTotalRows] = useState(0);
  const [isChanged, setIsChanged] = useState(false);

  // Search states
  const [searchName, setSearchName] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');

  // Update total rows whenever data changes
  useEffect(() => {
    if (gridRef.current) {
      setTotalRows(gridRef.current.getRowData().length);
    }
  }, [data]);

  const flattenMenuItemTree = (
    items: MenuItem[],
    parentId: string | null = null,
    level = 0,
  ): TreeMenu[] => {
    const result: TreeMenu[] = [];

    items.forEach((item, index) => {
      // Since Prompt Menu Management only manages Prompt Groups (no programs),
      // we treat all items as Groups ('G') so child items can be added under any of them.
      const type: 'G' | 'P' = 'G';

      result.push({
        id: item.id,
        name: item.label,
        type: type,
        level: level,
        parentId: parentId,
        order: index + 1,
        isExpanded: item.isDefaultExpanded || false,
        isActive: (item as any).del_yn === 'Y' ? 'N' : 'Y',
        dataType: 'E', // Use E to hide program column since Prompt Groups don't map to programs
      });

      if (item.children && item.children.length > 0) {
        result.push(...flattenMenuItemTree(item.children, item.id, level + 1));
      }
    });

    return result;
  };

  const loadOnce = useRef(false);

  const fetchDataPromptMenu = async () => {
    const res = await promptTemplateService.getMenuData('Y');
    const data = flattenMenuItemTree(res);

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
          await fetchDataPromptMenu();
        }
      } catch (err) {
        console.error('Fail to fetch data for Prompt Menu Management: ', err);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Filtered data computed from raw data and search query
  const filteredData = useMemo(() => {
    if (!data) return [];
    if (!activeSearchQuery.trim()) return data;

    const queryLower = activeSearchQuery.toLowerCase().trim();
    const keepIds = new Set<string>();

    // 1. Find directly matching items
    const matchedItems = data.filter((item) =>
      item.name.toLowerCase().includes(queryLower),
    );

    // 2. Collect all ancestors for each matched item to maintain hierarchy
    const itemMap = new Map<string, TreeMenu>();
    data.forEach((item) => itemMap.set(item.id, item));

    matchedItems.forEach((item) => {
      keepIds.add(item.id);

      let current = item;
      while (current.parentId && itemMap.has(current.parentId)) {
        const parent = itemMap.get(current.parentId)!;
        keepIds.add(parent.id);
        current = parent;
      }
    });

    // 3. Construct filtered array and auto-expand kept Group nodes so matches are visible
    return data
      .filter((item) => keepIds.has(item.id))
      .map((item) => {
        if (item.type === 'G') {
          return {
            ...item,
            isExpanded: true,
          };
        }
        return item;
      });
  }, [data, activeSearchQuery]);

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

  const mapTreeMenuToPromptGrp = (menus: TreeMenu[]): PromptGrp[] => {
    return menus.map((menu) => ({
      prompt_grp_id: menu.id,
      prompt_par_id: menu.parentId || null,
      prompt_grp_nm: menu.name,
      prompt_grp_sort_ord: menu.order,
      prompt_df_val: 'N', // default value
      del_yn: menu.isActive === 'N' ? 'Y' : 'N',
    }));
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
          const { isNew, isExpanded, ...rest } = item;
          create.push(rest as TreeMenu);
        } else {
          // Modified existing row
          const { isNew, isExpanded, ...rest } = item;
          update.push(rest as TreeMenu);
        }
      });

      const payload = {
        create: mapTreeMenuToPromptGrp(create),
        update: mapTreeMenuToPromptGrp(update),
        delete_ids: deletedIds,
      };
      await promptTemplateService.batchUpdatePromptGrps(payload);

      gridRef.current.setDeletedIds([]);
      await fetchDataPromptMenu();
      setIsChanged(false);
      showSnackbar('success', t('Save successfully!'));
    } catch (err) {
      console.error('Save error: ', err);
      showSnackbar('error', t('Save Error!'));
    } finally {
      setLoading(false);
    }
  };

  // Search Form Handlers
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchDataPromptMenu();
      setActiveSearchQuery(searchName);
    } catch (err) {
      console.error('Search error: ', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchReset = async () => {
    setSearchName('');
    setActiveSearchQuery('');
    setLoading(true);
    try {
      await fetchDataPromptMenu();
    } catch (err) {
      console.error('Reset error: ', err);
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

      {/* <SearchArea onSubmit={handleSearchSubmit} onReset={handleSearchReset}>
        <InputWithLabel
          label={t('Menu Name')}
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          sx={{ minWidth: 320 }}
          size="small"
          maxLengthInput={250}
          placeholder={t('Please enter Menu Name')}
        />
      </SearchArea> */}

      <SectionArea>
        <Box
          px={1.5}
          py={1}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Prompt Menu')}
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
          initialData={filteredData}
          onError={(msg: string) => showSnackbar('error', msg)}
          onDeleteRaw={handleDeleteRowById}
          onRowDataChange={onRowDataChange}
          dataType="E" // Use E to hide program column entirely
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
