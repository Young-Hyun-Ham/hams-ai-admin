'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Box, Stack, Grid, Typography, IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useApiMainStore } from '../utils/apiMainStore';

import { COLORS } from '@/lib/constants/color';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import MenuTree from '@/app/knowledge/chunks/[stream]/[module]/uic/[recordId]/components/MenuTree';
import { ChunkCard } from '@/app/knowledge/[second]/[[...segments]]/views/bsa/components/ChunkCard';
import SectionArea from '@/components/common/SectionArea';
import { getInitialSelectionByProgramId } from '@/app/knowledge/chunks/[stream]/[module]/uic/[recordId]/components/MenuTree';
import { ModuleChunkImageMenuTreeItemProps } from '@/lib/types/chunkImage';
import { getMenus } from '@/lib/api/services/menuChunkService';
import { ChunkMenu } from '@/lib/types/chunkMenu';
import { apiMainService } from '@/lib/api/services/apiMainService';
import { SchemaResponseApi } from '@/lib/types/apiMain';
import { ChunkProps } from '@/lib/types/bsa';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';

type LeftAreaProps = {
  streamParam?: string;
  moduleParam?: string;
  programParam?: string;
  api_defn_id?: string;
  selectedApi: (apiId: string) => void;
  hasUnsavedChanges?: boolean;
};

export default function LeftArea({
  streamParam,
  moduleParam,
  programParam,
  api_defn_id,
  selectedApi,
  hasUnsavedChanges,
}: LeftAreaProps) {
  const { t } = useTranslation();
  const { showConfirm } = useAlert();
  const isRouteMode = useApiMainStore((s) => s.isRouteMode);
  const appendApisToRouter = useApiMainStore((s) => s.appendApisToRouter);
  const [selectedChunk, setSelectedChunk] = useState<ChunkProps>();

  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [listApi, setListApi] = useState<SchemaResponseApi[]>();
  const [loading, setLoading] = useState(false);

  /*const [menuTree, setMenuTree] = useState<ModuleChunkImageMenuTreeItemProps[]>(
    [],
  );*/

  const menuTree = useApiMainStore((s) => s.menuTree);
  const setMenuTree = useApiMainStore((s) => s.setMenuTree);

  const { selected: initialSelectedItem } = useMemo(
    () =>
      getInitialSelectionByProgramId(
        menuTree as ModuleChunkImageMenuTreeItemProps[],
        streamParam,
        moduleParam,
        programParam,
      ),
    [menuTree, streamParam, moduleParam, programParam],
  );
  const [selectedTreeItem, setSelectedTreeItem] =
    useState<ModuleChunkImageMenuTreeItemProps | null>(null);

  const currentSelectedTreeItem = useMemo(
    () => selectedTreeItem ?? initialSelectedItem,
    [selectedTreeItem, initialSelectedItem],
  );

  const buildOrderedMenu = (menus: ChunkMenu[]): ChunkMenu[] => {
    const childrenMap = new Map<string | null, ChunkMenu[]>();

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

    const result: ChunkMenu[] = [];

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

  const mapMenuWithLevel = (data: ChunkMenu[]): Map<string, number> => {
    const map = new Map<string, ChunkMenu>();
    const levelMap = new Map<string, number>();

    // build lookup map (NO level here)
    data.forEach((item) => {
      map.set(item.hiera_id, item);
    });

    const getLevel = (item: ChunkMenu): number => {
      // cached
      if (levelMap.has(item.hiera_id)) {
        return levelMap.get(item.hiera_id)!;
      }

      // root
      if (!item.par_hiera_id) {
        levelMap.set(item.hiera_id, 1);
        return 0;
      }

      const parent = map.get(item.par_hiera_id);
      if (!parent) {
        levelMap.set(item.hiera_id, 1);
        return 1;
      }

      const level = getLevel(parent) + 1;
      levelMap.set(item.hiera_id, level);
      return level;
    };

    data.forEach((item) => getLevel(item));

    return levelMap;
  };

  const mapMenuItemsToMenus = (
    items: ChunkMenu[],
  ): ModuleChunkImageMenuTreeItemProps[] => {
    const levelMap = mapMenuWithLevel(items);

    return items.map<ModuleChunkImageMenuTreeItemProps>((item) => ({
      id: item.hiera_id,
      index: item.hiera_dsp_ord_nr,
      level: levelMap.get(item.hiera_id) ?? 1,
      label: item.hiera_menu_nm,
      pgm_id: item.pgm_id,
      strm_cd: item.strm_cd,
      strm_nm: !item.mod_cd ? item.hiera_menu_nm : '',
      mod_cd: item.mod_cd,
      mod_nm: !item.strm_cd ? item.hiera_menu_nm : '',
      elem_id: '',
      parent_code: item.par_hiera_id,
      children: [],
    }));
  };

  function buildTreeApiDto(raw: any[]): ModuleChunkImageMenuTreeItemProps[] {
    // Map to store nodes indexed by their unique 'path'
    const nodesByPath = new Map<string, ModuleChunkImageMenuTreeItemProps>();

    // Step 1: Map all raw items to MenuItem objects
    raw.forEach((item) => {
      nodesByPath.set(item.id, item);
    });

    const roots: ModuleChunkImageMenuTreeItemProps[] = [];

    // Step 2: Construct the tree structure
    nodesByPath.forEach((node) => {
      if (node.level === 1) {
        roots.push(node);
        return;
      }

      if (node.parent_code) {
        let parentFound = false;
        for (const potentialParent of nodesByPath.values()) {
          if (
            potentialParent.id === node.parent_code &&
            potentialParent.level === node.level - 1
          ) {
            potentialParent.children.push(node);
            parentFound = true;
            break;
          }
        }

        if (!parentFound) roots.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  const loadMenuTreeData = useCallback(async () => {
    try {
      const response = (await getMenus()) as ChunkMenu[];
      const order = buildOrderedMenu(response);
      const data = mapMenuItemsToMenus(order);
      const tree = buildTreeApiDto(data as unknown as any);
      setMenuTree(tree);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, [setMenuTree]);

  const collectProgramIds = (
    node: ModuleChunkImageMenuTreeItemProps,
  ): string[] => {
    const result: string[] = [];

    const dfs = (item: ModuleChunkImageMenuTreeItemProps) => {
      if (item.pgm_id) {
        result.push(item.pgm_id);
      }

      item.children?.forEach(dfs);
    };

    dfs(node);

    return [...new Set(result)];
  };

  const fetchListApiByPrograms = useCallback(
    async (programIds: string[]) => {
      try {
        setLoading(true);

        const raw = await apiMainService.getListApi(programIds.join(','));

        const uniqueApis = Array.from(
          new Map(
            (raw.datas ?? []).map((item) => [item.api_defn_id, item]),
          ).values(),
        );

        setListApi(uniqueApis);

        if (isRouteMode) {
          const apiIds = uniqueApis.map((item) => item.api_defn_id);

          if (apiIds.length) {
            const api_dtl = (await apiMainService.getApiDetails(apiIds)) ?? [];

            appendApisToRouter(
              api_dtl.map((item: any, index: number) => ({
                ...item,
                seq: index + 1,
                category: 'API Menu',
              })),
              'API Menu',
            );
          }
        }

        return uniqueApis;
      } finally {
        setLoading(false);
      }
    },
    [isRouteMode, appendApisToRouter],
  );

  const handleClickMenu = async (
    item: ModuleChunkImageMenuTreeItemProps | null,
  ) => {
    if (!item) return;

    if (currentSelectedTreeItem?.id === item?.id) {
      return;
    }

    setSelectedTreeItem(item);

    if (!item.parent_code) {
      return;
    }

    const pgmIds = collectProgramIds(item);

    if (!pgmIds.length) {
      return;
    }

    await fetchListApiByPrograms(pgmIds);
  };

  /* ============================ Unsaved Change Confirmation ============================ */
  const confirmUnsavedChanges = useCallback(async (): Promise<boolean> => {
    if (!hasUnsavedChanges) return true;

    return await showConfirm(
      t('Unsaved Changes'),
      t('You have unsaved changes. Do you want to discard them?'),
    );
  }, [showConfirm, t, hasUnsavedChanges]);

  async function handleSelectChunk(chunk: ChunkProps) {
    if (chunk) {
      const ok = await (confirmUnsavedChanges
        ? confirmUnsavedChanges()
        : Promise.resolve(true));

      if (!ok) return;

      setSelectedChunk(chunk);
      selectedApi(chunk.content);
    }
  }

  useEffect(() => {
    if (menuTree.length > 0) return;
    loadMenuTreeData();
  }, []);

  const initializedFromParam = useRef(false);
  useEffect(() => {
    if (!programParam) return;

    if (initializedFromParam.current) return;

    initializedFromParam.current = true;

    fetchListApiByPrograms([programParam]);
  }, [programParam, fetchListApiByPrograms]);

  return (
    <Grid
      sx={{
        height: '100%',
        flex: isMenuCollapsed
          ? '0 0 64px'
          : isRouteMode
            ? '0 0 288px'
            : '0 0 auto',
        minWidth: isMenuCollapsed ? '64px' : isRouteMode ? '288px' : '320px',
        transition: 'all 240ms ease',
      }}
    >
      <AppLoadingOverlay loading={loading} />
      <SectionArea>
        <Stack direction="row" sx={{ width: '100%', height: '100%' }}>
          {/** Start sidebar menu tree */}
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              overflow: 'hidden',
            }}
          >
            <Box
              aria-label="Menu Tree"
              aria-expanded={!isMenuCollapsed}
              borderRight={1}
              borderColor={COLORS.blueGrey[100]}
              flex={`0 0 ${isMenuCollapsed ? '40px' : '264px'}`}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                minHeight: 0,
                transition: 'all 240ms ease',
                willChange: 'width',
              }}
            >
              <Box
                display={'flex'}
                alignItems={'center'}
                justifyContent={isMenuCollapsed ? 'center' : 'flex-start'}
                gap={0.5}
                px={isMenuCollapsed ? 0 : 0.5}
                py={1}
                borderBottom={isMenuCollapsed ? 0 : 1}
                borderColor={COLORS.blueGrey[100]}
              >
                <IconButton
                  aria-label={
                    isMenuCollapsed ? 'Expand Menu Tree' : 'Collapse Menu Tree'
                  }
                  onClick={() => setIsMenuCollapsed((prev) => !prev)}
                  sx={{ p: isMenuCollapsed ? 0.5 : 1 }}
                >
                  {isMenuCollapsed ? (
                    <LeftPanelOpenIcon />
                  ) : (
                    <LeftPanelCloseIcon />
                  )}
                </IconButton>
                <Typography
                  fontSize={14}
                  fontWeight={500}
                  color="text.primary"
                  sx={{
                    transition: 'opacity 200ms ease, transform 200ms ease',
                    opacity: isMenuCollapsed ? 0 : 1,
                    transform: isMenuCollapsed ? 'translateX(-4px)' : 'none',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {t(`UI`)}
                </Typography>
              </Box>
              <Box
                sx={{
                  flex: 1,
                  width: '264px',
                  minWidth: '264px',
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  transition: 'opacity 200ms ease, transform 200ms ease',
                  willChange: 'transform, opacity',
                  opacity: isMenuCollapsed ? 0 : 1,
                  transform: isMenuCollapsed ? 'translateX(-218px)' : 'none',
                  pointerEvents: isMenuCollapsed ? 'none' : 'auto',
                }}
                aria-hidden={isMenuCollapsed}
              >
                <MenuTree
                  items={menuTree}
                  ariaLabel="Menu Tree"
                  selectedId={currentSelectedTreeItem?.id}
                  onSelect={(_, item) => handleClickMenu(item)}
                  enableFolding={true}
                  indentMenu={true}
                />
              </Box>
            </Box>
          </Box>
          {/** End sidebar menu tree */}
          {!isRouteMode && (
            <Box
              sx={{
                flex: 1,
                minWidth: isMenuCollapsed ? 0 : 200,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                pl: 1.5,
              }}
            >
              <Stack
                direction="column"
                spacing={1}
                sx={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  minWidth: 200,
                  '& > div': {
                    overflow: 'unset',
                  },
                  '& button[aria-label="More Options"]': {
                    display: 'none',
                  },
                }}
              >
                {listApi?.map((e) => (
                  <ChunkCard
                    key={e.api_defn_id}
                    chunk={{
                      title: e.api_endpt_addrs,
                      status: 'done',
                      content: e.api_defn_id,
                      progressId: '',
                      embeddingAt: null,
                      updatedAt: new Date(),
                      createdAt: new Date(),
                      attachedFile: [],
                    }}
                    selected={
                      selectedChunk?.content === e.api_defn_id ||
                      api_defn_id === e.api_defn_id
                    }
                    onSelect={(c) => handleSelectChunk(c)}
                  />
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      </SectionArea>
    </Grid>
  );
}
