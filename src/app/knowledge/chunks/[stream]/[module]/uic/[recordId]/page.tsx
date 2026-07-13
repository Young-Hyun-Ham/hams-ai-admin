'use client';

import {
  Backdrop,
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import { ArrowBack } from '@mui/icons-material';
import { useGridApiRef } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';

import ModuleChunkEdit from './edit';
import ModuleChunkEmbedding from './embedding';
import DocViewer from '../../man/[id]/components/DocViewer';
import { getInitialSelection } from './components/MenuTree';

import { ModuleTableProps, ChunkProps } from '@/lib/types/chunkImage';
import { COLORS } from '@/lib/theme';
import SegmentedTabs from '@/components/common/SegmentedTabs';
import { useHeaderStore } from '@/lib/store/headerStore';
import { useModuleStore } from '@/app/knowledge/chunks/utils/moduleStoreChunkImage';
import { chunkImageService } from '@/lib/api/services/chunkImageService';
import { ModuleChunkImageMenuTreeItemProps } from '@/lib/types/chunkImage';
import { useTitleStore } from '@/lib/store/titleStore';
import { useBSAStore } from '@/lib/store/bsaStore';
import { useBreadcrumbStore } from '@/lib/store/breadcrumbStore';
import { breadcrumbFor } from '@/lib/navigation';
import useAlert from '@/lib/hooks/useAlert';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

function findSecondNode(
  root: ModuleChunkImageMenuTreeItemProps,
  targetId: string,
): ModuleChunkImageMenuTreeItemProps | null {
  if (root.id === targetId) return null;

  for (const child of root.children) {
    if (containsNode(child, targetId)) {
      return child;
    }
  }

  return null;
}

function containsNode(
  node: ModuleChunkImageMenuTreeItemProps,
  targetId: string,
): boolean {
  if (node.id === targetId) return true;
  for (const c of node.children) {
    if (containsNode(c, targetId)) return true;
  }
  return false;
}

export default function ModuleChunkList() {
  const { showAlert } = useAlert();
  const { t } = useTranslation(); // i18n
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const apiRef = useGridApiRef();
  const setHeaderNode = useHeaderStore((s) => s.setHeaderNode);
  const setTitleNode = useTitleStore((s) => s.setTitleNode);
  const params = useParams();
  const idParam = (params as { recordId?: string })?.recordId;
  const streamParam = (params as { stream?: string })?.stream?.toUpperCase();
  const moduleParam = (params as { module?: string })?.module?.toUpperCase();
  const chunks = useModuleStore((s) => s.chunks);
  const setChunks = useModuleStore((s) => s.setChunks);
  const selectedChunk = useModuleStore((s) => s.selectedChunk);
  const setSelectedChunk = useModuleStore((s) => s.setSelectedChunk);
  const docViewerOpen = useBSAStore((s) => s.docViewerOpen);
  const setDocViewerOpen = useBSAStore((s) => s.setDocViewerOpen);
  const [selectedData, setSelectedData] = useState<ModuleTableProps[]>();
  const [menuTree, setMenuTree] = useState<ModuleChunkImageMenuTreeItemProps[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);
  const docLoading = useBSAStore((s) => s.docLoading);
  const setDocLoading = useBSAStore((s) => s.setDocLoading);
  const docViewerUrl = useBSAStore((s) => s.docViewerUrl);
  const setDocViewerUrl = useBSAStore((s) => s.setDocViewerUrl);

  const { selected: initialSelectedItem } = useMemo(
    () => getInitialSelection(menuTree, streamParam, moduleParam),
    [menuTree, streamParam, moduleParam],
  );

  const [selectedTreeItem, setSelectedTreeItem] =
    useState<ModuleChunkImageMenuTreeItemProps | null>(initialSelectedItem);
  const [secondParentMenu, setSecondParentMenu] =
    useState<ModuleChunkImageMenuTreeItemProps | null>(initialSelectedItem);
  const [activeTab, setActiveTab] = useState<string>('edit');
  const router = useRouter();
  const setBreadcrumbs = useBreadcrumbStore((s) => s.setBreadcrumbs);
  const [isSelectedChunk, setIsSelectedChunk] = useState<boolean>(false);

  const handleClickMenu = (item: ModuleChunkImageMenuTreeItemProps | null) => {
    setSelectedTreeItem(item);

    if (!item || !idParam) return;

    const secondNode = findSecondNode(menuTree[0], item.id);
    setSecondParentMenu(secondNode);
    const { strm_cd: strm_cd, mod_cd: mod_cd } = secondNode ?? {};
    if (!strm_cd || !mod_cd) return;
    const url = `/knowledge/chunks/${strm_cd}/${mod_cd}/uic/${idParam}`;
    setBreadcrumbs(breadcrumbFor(url));
  };

  // Reset selectedChunk only when selectedTreeItem or selectedRow changes
  useEffect(() => {
    if (activeTab === 'embedding') {
      setDocViewerOpen(false);
      setDocViewerUrl(null);
    }
  }, [activeTab, setDocViewerOpen]);
  useEffect(() => {
    setDocViewerOpen(false);
    setDocViewerUrl(null);

    return () => {
      setDocViewerOpen(false);
      setDocViewerUrl(null);
      setDocLoading(false);
      setSelectedChunk(null);
    };
  }, [setDocViewerOpen, setDocViewerUrl, setDocLoading, setSelectedChunk]);

  const loadMenuTreeData = useCallback(async () => {
    try {
      const params = {
        strm_cd: streamParam,
      };
      const res = await chunkImageService.getChunkImageMenuTree(params);

      setMenuTree(res);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, [streamParam]);

  const loadChunk = useCallback(
    async (hiera_id: string) => {
      try {
        const params = {
          hiera_id: hiera_id,
        };
        const res = await chunkImageService.getChunkCard(params);
        const preferredChunkId = searchParams.get('chnk_id');

        const transformed: ChunkProps[] = res.map((item) => ({
          $name: 'PROPS_UI',
          title: item.chnk_ti_cntn,
          content: item.chnk_txt_val,
          status: item.chnk_sts_cd,
          statusName: item.chnk_sts_nm,
          progressId: item.chnk_id,
          docu_fil_id: item.docu_fil_id,
          elementId: item.elem_id,
          programId: item.chnk_pgm_nr,
          pgm_tcd: item.pgm_tcd,
          strm_cd: item.strm_cd,
          mod_cd: item.mod_cd,
          order: item.chnk_ord_nr,
          attachedFile: [],
          embeddingAt: null,
          updatedAt: item.upd_dt,
          createdAt: null,
        }));
        setChunks(transformed);
        if (preferredChunkId) {
          const found = transformed.find(
            (x) => x.progressId === preferredChunkId,
          );
          if (found) {
            setSelectedChunk(found);
            router.replace(pathname);
            return;
          }
        } else if (isSelectedChunk && selectedChunk) {
          const found = transformed.find(
            (x) => x.progressId === selectedChunk.progressId,
          );
          if (found) {
            setSelectedChunk(found);
          }
          setIsSelectedChunk(false);
        }
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [chunks, setChunks],
  );

  const loadChunkForEmbed = useCallback(async () => {
    try {
      const params = {
        strm_cd: streamParam,
      };
      const res = await chunkImageService.getChunkCardEmbed(params);

      const transformed: ChunkProps[] = res.map((item) => ({
        $name: 'PROPS_UI',
        title: item.chnk_ti_cntn,
        content: item.chnk_txt_val,
        status: item.chnk_sts_cd,
        statusName: item.chnk_sts_nm,
        progressId: item.chnk_id,
        docu_fil_id: item.docu_fil_id,
        elementId: item.elem_id,
        programId: item.chnk_pgm_nr,
        pgm_tcd: item.pgm_tcd,
        strm_cd: item.strm_cd,
        mod_cd: item.mod_cd,
        order: item.chnk_ord_nr,
        attachedFile: [],
        embeddingAt: null,
        updatedAt: null,
        createdAt: null,
      }));
      setChunks(transformed);
      setIsSelectedChunk(true);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, [idParam, setChunks]);

  const loadOriginalFile = useCallback(async () => {
    if (idParam) {
      try {
        const res = await chunkImageService.getOriginalFile(
          'original',
          idParam,
        );

        router.push(res.access_url);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    }
  }, [idParam, router]);

  const loadAll = useCallback(async (tasks: any) => {
    setLoading(true);
    try {
      await Promise.all(tasks);
    } catch (err) {
      showAlert('error', 'Something wrong!!!', t('Something wrong!!!'));
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSelectedRow = useCallback(
    async (id: string) => {
      try {
        const res = await chunkImageService.getSelectedDocuFile(id);

        setSelectedData(res);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [setSelectedData],
  );

  useEffect(() => {
    const fetchChunkImage = async () => {
      if (activeTab === 'embedding') return;
      if (selectedChunk && selectedChunk.docu_fil_id) {
        setDocLoading(true);
        if (!docViewerOpen) {
          setDocViewerOpen(true);
        }

        try {
          const res = await chunkImageService.getOriginalFile(
            'original',
            selectedChunk.docu_fil_id,
          );

          if (res.access_url) {
            setDocViewerUrl(res.access_url);
          }
        } catch (err: any) {
          console.error('Error fetching chunk image:', err?.message || err);
        } finally {
          setDocLoading(false);
        }
      } else {
        setDocViewerOpen(false);
        setDocViewerUrl(null);
      }
    };

    fetchChunkImage();
  }, [
    selectedChunk,
    setDocViewerOpen,
    setDocLoading,
    setDocViewerUrl,
    activeTab,
  ]);

  useEffect(() => {
    if (idParam) {
      loadAll([loadSelectedRow(idParam), loadMenuTreeData()]);
    }
  }, [idParam, loadAll, loadSelectedRow, loadMenuTreeData]);

  useEffect(() => {
    if (selectedTreeItem && idParam) {
      if (activeTab == 'embedding') {
        loadAll([loadChunkForEmbed()]);
      } else {
        loadAll([loadChunk(selectedTreeItem.id)]);
      }
    }
  }, [activeTab]);

  useEffect(() => {
    setSelectedTreeItem(initialSelectedItem);
    setSecondParentMenu(initialSelectedItem);
  }, [initialSelectedItem]);

  useEffect(() => {
    setSelectedChunk(null);
  }, [selectedTreeItem, idParam, setSelectedChunk]);

  useEffect(() => {
    const header = (
      <Box
        display={'inline-flex'}
        flex={1}
        justifyContent={'space-between'}
        alignItems={'center'}
      >
        <Breadcrumbs>
          <Box />
          <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
            <Typography lineHeight={1} fontSize={12} color="text.primary">
              {secondParentMenu ? secondParentMenu.strm_nm : '-'}
            </Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
            <Typography lineHeight={1} fontSize={12} color="text.primary">
              {secondParentMenu ? secondParentMenu.mod_nm : '-'}
            </Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
            <Typography lineHeight={1} fontSize={12} color="text.primary">
              {secondParentMenu ? secondParentMenu.label + ' UI' : '-'}
            </Typography>
          </Box>
          {selectedChunk && activeTab === 'edit' && (
            <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
              <Typography lineHeight={1} fontSize={12} color="text.primary">
                {
                  chunks.find((c) => c.progressId === selectedChunk.progressId)
                    ?.title
                }
              </Typography>
            </Box>
          )}
          {activeTab === 'embedding' && (
            <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
              <Typography lineHeight={1} fontSize={12} color="text.primary">
                Data Embedding
              </Typography>
            </Box>
          )}
        </Breadcrumbs>
        {/* <IconButton
          onClick={() => {
            console.log(docViewerOpen);
            setDocViewerOpen(!docViewerOpen);
          }}
          aria-label="Toggle Origin DOC viewer"
          title="Origin DOC"
          size="small"
          sx={{
            color: COLORS.grey[600],
            border: '1px solid',
            borderColor: COLORS.blueGrey[100],
            borderRadius: '9999px',
            '&:hover': {
              borderColor: COLORS.blueGrey[200],
            },
          }}
        >
          <DescriptionIcon sx={{ fontSize: 20 }} />
        </IconButton>{' '} */}
      </Box>
    );
    const title = (
      <Box display={'flex'} alignItems={'center'}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack sx={{ fontSize: 14 }} />}
          sx={{
            mr: 2,
            borderRadius: '16px',
            borderColor: '#767676',
            color: 'text.primary',
            height: '34px',
            textTransform: 'none',
          }}
          onClick={handleBackClick}
        >
          {t('Back')}
        </Button>
        <Typography
          variant="h5"
          sx={{ fontSize: '20px', fontWeight: 700, lineHeight: 1 }}
        >
          {selectedData ? selectedData[0].docu_fil_nm : ''}
        </Typography>
      </Box>
    );
    setHeaderNode(header);
    setTitleNode(null);
    if (selectedData) {
      apiRef.current?.selectRow(selectedData[0].docu_fil_id, true, true);
    }
    return () => {
      setHeaderNode(null);
      setTitleNode(null);
    };
  }, [
    setHeaderNode,
    setTitleNode,
    apiRef,
    selectedData,
    selectedChunk,
    chunks,
    activeTab,
    secondParentMenu,
  ]);

  useEffect(() => {
    if (selectedTreeItem && idParam) {
      loadAll([loadChunk(selectedTreeItem.id)]);
    }
  }, [selectedTreeItem, setChunks]);

  // Guard: Keep selectedChunk in sync with chunks; reset only if missing
  useEffect(() => {
    if (!selectedChunk) return;
    const latest = chunks.find(
      (c) => c.progressId === selectedChunk.progressId,
    );
    if (!latest) {
      setSelectedChunk(null);
      return;
    }
    // Only sync when persisted data changed (e.g., after Save/Embedding)
    if (
      latest.updatedAt !== selectedChunk.updatedAt ||
      latest.embeddingAt !== selectedChunk.embeddingAt
    ) {
      setSelectedChunk(latest);
    }
  }, [chunks, selectedChunk, setSelectedChunk]);

  const handleBackClick = () => {
    router.back();
  };
  return (
    <Box flex={1} sx={{ minHeight: 0 }} height={'100%'} display={'flex'}>
      <Box
        flex={1}
        sx={{ minHeight: 0 }}
        height={'100%'}
        display={'flex'}
        flexDirection={'column'}
        gap={1.5}
      >
        <AppLoadingOverlay loading={loading} />
        {(!selectedData || selectedChunk || activeTab === 'embedding') && (
          <SegmentedTabs
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Module Tabs"
            items={[
              { value: 'edit', label: t('Data Edit') },
              { value: 'embedding', label: t('Data Embedding') },
            ]}
          />
        )}
        <Box display={'flex'} alignItems={'center'} gap={1}>
          <Button variant="outlined" size="small" onClick={() => router.back()}>
            {t('Back')}
          </Button>
          <Typography
            fontSize={16}
            fontWeight={500}
            color="text.primary"
            lineHeight={1.5}
          >
            {secondParentMenu ? secondParentMenu.label + ' UI' : '-'}
          </Typography>
        </Box>
        <Box
          border={1}
          flexGrow={1}
          height={0}
          minHeight={0}
          borderRadius={2}
          borderColor={COLORS.blueGrey[100]}
          display={'flex'}
          overflow={'hidden'}
        >
          {selectedData ? (
            activeTab === 'edit' ? (
              <ModuleChunkEdit
                idParam={idParam}
                streamParam={streamParam}
                moduleParam={moduleParam}
                setLoading={setLoading}
                selectedData={selectedData[0]}
                selectedTreeItem={selectedTreeItem}
                handleClickMenu={handleClickMenu}
                menuTree={menuTree}
                onNext={() => setActiveTab('embedding')}
              />
            ) : (
              <ModuleChunkEmbedding
                idParam={idParam}
                streamParam={streamParam}
                moduleParam={moduleParam}
                setLoading={setLoading}
                loadChunkForEmbed={loadChunkForEmbed}
              />
            )
          ) : null}
        </Box>
      </Box>

      <DocViewer url={docViewerUrl}>
        <Box
          sx={{
            height: '100%',
            width: '100%',
            p: 0,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {docLoading ? (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              height="100%"
            >
              <CircularProgress />
            </Box>
          ) : docViewerUrl ? (
            <iframe
              src={docViewerUrl}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title="Chunk Document Viewer"
            />
          ) : (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              height="100%"
            >
              <Typography variant="body2" color="text.secondary">
                {t('Select a chunk to view the image.')}
              </Typography>
            </Box>
          )}
        </Box>
      </DocViewer>
    </Box>
  );
}
