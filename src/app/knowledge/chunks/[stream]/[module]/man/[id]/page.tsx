'use client';

import {
  Box,
  Breadcrumbs,
  Button,
  CircularProgress,
  Typography,
  IconButton,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState, use } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ArrowBack } from '@mui/icons-material';
import { useGridApiRef } from '@mui/x-data-grid';
import DescriptionIcon from '@mui/icons-material/Description';
import { useTranslation } from 'react-i18next';

import ModuleChunkEdit from './edit';
import ModuleChunkEmbedding from './embedding';
import DocViewer from './components/DocViewer';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
const PdfViewer = dynamic(() => import('@/components/common/PdfViewer'), {
  ssr: false,
  loading: () => (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="100%"
    >
      <CircularProgress />
    </Box>
  ),
});
import {
  ModuleTableProps,
  ModuleMenuTreeItemProps,
  ChunkProps,
} from '@/lib/types/chunk';
import { COLORS } from '@/lib/theme';
import SegmentedTabs from '@/components/common/SegmentedTabs';
import { useHeaderStore } from '@/lib/store/headerStore';
import { useModuleStore } from '@/app/knowledge/chunks/utils/moduleStore';
import { chunkService } from '@/lib/api/services/chunkService';
import { useTitleStore } from '@/lib/store/titleStore';
import { useBSAStore } from '@/lib/store/bsaStore';
import useAlert from '@/lib/hooks/useAlert';

function getInitialSelection(
  items: ModuleMenuTreeItemProps[],
  urlElemId?: string | null,
): {
  selected: ModuleMenuTreeItemProps | null;
  expandedIds: string[];
} {
  if (!items || items.length === 0) {
    return { selected: null, expandedIds: [] };
  }

  if (urlElemId) {
    const expanded: string[] = [];

    const findNode = (
      nodes: ModuleMenuTreeItemProps[],
      parentChain: string[],
    ): ModuleMenuTreeItemProps | null => {
      for (const n of nodes) {
        if (n.id === urlElemId) {
          return n;
        }
        if (n.children?.length) {
          const found = findNode(n.children, [...parentChain, n.id]);
          if (found) {
            expanded.push(...parentChain, n.id);
            return found;
          }
        }
      }
      return null;
    };

    const selected = findNode(items, []);
    if (selected) {
      return { selected, expandedIds: [...new Set(expanded)] };
    }
  }

  const first = [...items].sort((a, b) => a.index - b.index)[0];
  if (first.children && first.children.length > 0) {
    const firstChild = [...first.children].sort((a, b) => a.index - b.index)[0];
    return { selected: firstChild, expandedIds: [first.id] };
  }
  return { selected: first, expandedIds: [] };
}

type PageProps = {
  params: Promise<{ id: string; stream: string; module: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default function Page({ params, searchParams }: PageProps) {
  const resolvedParams = use(params);
  const resolvedSearchParams = use(searchParams);

  const { t } = useTranslation();
  const pathname = usePathname();
  const urlElemId = (resolvedSearchParams.elem_id as string) ?? null;
  const apiRef = useGridApiRef();
  const setHeaderNode = useHeaderStore((s) => s.setHeaderNode);
  const setTitleNode = useTitleStore((s) => s.setTitleNode);
  const idParam = resolvedParams.id;
  const streamParam = resolvedParams.stream?.toUpperCase();
  const moduleParam = resolvedParams.module?.toUpperCase();
  const chunks = useModuleStore((s) => s.chunks);
  const setChunks = useModuleStore((s) => s.setChunks);
  const selectedChunk = useModuleStore((s) => s.selectedChunk);
  const setSelectedChunk = useModuleStore((s) => s.setSelectedChunk);
  const isLoading = useModuleStore((s) => s.isLoading);
  const setIsLoading = useModuleStore((s) => s.setIsLoading);
  const docViewerOpen = useBSAStore((s) => s.docViewerOpen);
  const setDocViewerOpen = useBSAStore((s) => s.setDocViewerOpen);
  const [selectedData, setSelectedData] = useState<ModuleTableProps[]>();
  const [menuTree, setMenuTree] = useState<ModuleMenuTreeItemProps[]>([]);
  const docLoading = useBSAStore((s) => s.docLoading);
  const setDocLoading = useBSAStore((s) => s.setDocLoading);
  const docViewerUrl = useBSAStore((s) => s.docViewerUrl);
  const setDocViewerUrl = useBSAStore((s) => s.setDocViewerUrl);
  const { showSnackbar } = useAlert();
  const { selected: initialSelectedItem } = useMemo(
    () => getInitialSelection(menuTree, urlElemId),
    [menuTree, urlElemId],
  );

  const [selectedTreeItem, setSelectedTreeItem] =
    useState<ModuleMenuTreeItemProps | null>(initialSelectedItem);
  const [prevInitial, setPrevInitial] =
    useState<ModuleMenuTreeItemProps | null>(null);
  const [activeTab, setActiveTab] = useState<string>('edit');

  if (initialSelectedItem !== prevInitial) {
    setPrevInitial(initialSelectedItem);
    setSelectedTreeItem(initialSelectedItem);
  }

  const [prevKey, setPrevKey] = useState<string>('');
  const currentKey = `${selectedTreeItem?.id}-${idParam}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
  }

  useEffect(() => {
    void (async () => {
      await Promise.resolve();
      setSelectedChunk(null);
    })();
  }, [currentKey, setSelectedChunk]);

  const router = useRouter();

  const handleTabChange = (val: string) => {
    setActiveTab(val);
    if (val === 'embedding') {
      setDocViewerOpen(false);
      setDocViewerUrl(null);
    }
  };

  const handleBackClick = () => {
    router.back();
  };

  useEffect(() => {
    queueMicrotask(() => {
      setDocViewerOpen(false);
      setDocViewerUrl(null);
    });

    return () => {
      queueMicrotask(() => {
        setDocViewerOpen(false);
        setDocViewerUrl(null);
        setDocLoading(false);
        setSelectedChunk(null);
      });
    };
  }, [setDocViewerOpen, setDocViewerUrl, setDocLoading, setSelectedChunk]);

  const loadMenuTreeData = useCallback(async (id: string | undefined) => {
    try {
      const res = await chunkService.getMenuTree(id);
      setMenuTree(res);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, []);

  const loadChunk = useCallback(
    async (elementId: string, docuFilId: string) => {
      try {
        const params = {
          elementId: elementId,
          docuFilId: docuFilId,
        };
        const res = await chunkService.getChunkCard(params);
        const preferredChunkId =
          (resolvedSearchParams.chnk_id as string) ?? null;

        const transformed: ChunkProps[] = res.map((item) => ({
          $name: 'PROPS_DOCS',
          title: item.chnk_ti_cntn,
          content: item.chnk_txt_val,
          status: item.chnk_sts_cd,
          statusName: item.chnk_sts_nm,
          progressId: item.chnk_id,
          elementId: item.elem_id,
          order: item.chnk_ord_nr,
          attachedFile: [],
          embeddingAt: null,
          updatedAt: item.upd_dt,
          createdAt: null,
          bboxes: item.bboxes || [],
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
        }
        setSelectedChunk(transformed[0]);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [
      pathname,
      resolvedSearchParams.chnk_id,
      router,
      setChunks,
      setSelectedChunk,
    ],
  );

  const loadChunkForEmbed = useCallback(async () => {
    try {
      const res = await chunkService.getChunkCardEmbed(idParam);

      const transformed: ChunkProps[] = res.map((item) => ({
        $name: 'PROPS_DOCS',
        title: item.chnk_ti_cntn,
        content: item.chnk_txt_val,
        status: item.chnk_sts_cd,
        statusName: item.chnk_sts_nm,
        progressId: item.chnk_id,
        elementId: item.elem_id,
        order: item.chnk_ord_nr,
        attachedFile: [],
        embeddingAt: null,
        updatedAt: null,
        createdAt: null,
        bboxes: item.bboxes || [],
      }));
      setChunks(transformed);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, [idParam, setChunks]);

  const loadOriginalFile = useCallback(async () => {
    if (activeTab === 'embedding') return;
    if (idParam) {
      setDocLoading(true);
      try {
        const res = await chunkService.getOriginalFile('original', idParam);
        if (res.access_url) {
          const url = `${res.access_url}#navpanes=0`;
          setDocViewerUrl(url);
        } else {
          throw new Error('No access URL returned');
        }
      } catch (err: any) {
        console.error('Error fetching:', err?.message || err);
        showSnackbar('error', t('Error loading original document.'));
      } finally {
        setDocLoading(false);
      }
    }
  }, [idParam, activeTab, setDocViewerUrl, showSnackbar, t]);

  const loadAll = useCallback(
    async (taskFns: (() => Promise<any>)[]) => {
      setIsLoading(true);
      try {
        await Promise.all(taskFns.map((fn) => fn()));
      } catch (err) {
        showSnackbar('error', t('Something wrong!!!'));
      } finally {
        setIsLoading(false);
      }
    },
    [showSnackbar, t, setIsLoading],
  );

  const loadSelectedRow = useCallback(
    async (id: string) => {
      try {
        const res = await chunkService.getSelectedDocuFile(id);
        setSelectedData(res);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [setSelectedData],
  );

  useEffect(() => {
    if (idParam) {
      void (async () => {
        await loadAll([
          () => loadSelectedRow(idParam),
          () => loadMenuTreeData(idParam),
        ]);
      })();
    }
  }, [idParam, loadAll, loadSelectedRow, loadMenuTreeData]);

  useEffect(() => {
    if (selectedTreeItem && idParam) {
      void (async () => {
        if (activeTab == 'embedding') {
          await loadAll([() => loadChunkForEmbed()]);
        } else {
          await loadAll([() => loadChunk(selectedTreeItem.id, idParam)]);
        }
      })();
    }
  }, [
    activeTab,
    idParam,
    selectedTreeItem,
    loadAll,
    loadChunkForEmbed,
    loadChunk,
  ]);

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
              {selectedData ? selectedData[0].strm_nm : '-'}
            </Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
            <Typography lineHeight={1} fontSize={12} color="text.primary">
              {selectedData ? selectedData[0].mod_nm : '-'}
            </Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
            <Typography lineHeight={1} fontSize={12} color="text.primary">
              {selectedData
                ? selectedData[0].mod_cd + ' ' + selectedData[0].docu_fil_nm
                : '-'}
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
                {t('Data Embedding')}
              </Typography>
            </Box>
          )}
        </Breadcrumbs>
        <IconButton
          onClick={() => {
            if (!docViewerOpen) {
              loadOriginalFile();
            }
            setDocViewerOpen(!docViewerOpen);
          }}
          aria-label="Toggle Origin DOC viewer"
          title={t('Origin DOC')}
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
        </IconButton>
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
    queueMicrotask(() => {
      setHeaderNode(header);
      setTitleNode(null);
    });
    if (selectedData) {
      apiRef.current?.selectRow(selectedData[0].docu_fil_id, true, true);
    }
    return () => {
      queueMicrotask(() => {
        setHeaderNode(null);
        setTitleNode(null);
      });
    };
  }, [
    setHeaderNode,
    setTitleNode,
    apiRef,
    selectedData,
    selectedChunk,
    chunks,
    activeTab,
    loadOriginalFile,
    docViewerOpen,
    setDocViewerOpen,
    handleBackClick,
    t,
  ]);

  useEffect(() => {
    if (!selectedChunk) return;
    void (async () => {
      await Promise.resolve();
      const latest = chunks.find(
        (c) => c.progressId === selectedChunk.progressId,
      );
      if (!latest) {
        setSelectedChunk(null);
        return;
      }
      if (
        latest.updatedAt !== selectedChunk.updatedAt ||
        latest.embeddingAt !== selectedChunk.embeddingAt
      ) {
        setSelectedChunk(latest);
      }
    })();
  }, [chunks, selectedChunk, setSelectedChunk]);

  return (
    <Box flex={1} sx={{ minHeight: 0 }} height={'100%'} display={'flex'}>
      <AppLoadingOverlay
        loading={isLoading}
        variant="fullscreen"
        zIndex={2000}
      />
      <Box
        flex={1}
        sx={{ minHeight: 0 }}
        height={'100%'}
        display={'flex'}
        flexDirection={'column'}
        gap={1.5}
      >
        {(isLoading ||
          !selectedData ||
          selectedChunk ||
          activeTab === 'embedding') && (
          <SegmentedTabs
            value={activeTab}
            onChange={handleTabChange}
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
            {selectedData
              ? `${selectedData[0].mod_nm}(${selectedData[0].mod_cd} ${selectedData[0].docu_fil_nm})`
              : '-'}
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
                setLoading={setIsLoading}
                selectedData={selectedData[0]}
                selectedTreeItem={selectedTreeItem}
                setSelectedTreeItem={setSelectedTreeItem}
                menuTree={menuTree}
                onNext={() => setActiveTab('embedding')}
              />
            ) : (
              <ModuleChunkEmbedding
                idParam={idParam}
                streamParam={streamParam}
                moduleParam={moduleParam}
                setLoading={setIsLoading}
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
            <PdfViewer
              url={docViewerUrl.split('#')[0]}
              highlights={selectedChunk?.bboxes || []}
            />
          ) : (
            <Box
              display="flex"
              alignItems="center"
              justifyContent="center"
              height="100%"
            >
              <Typography variant="body2" color="text.secondary">
                {t('Click the document icon to load content.')}
              </Typography>
            </Box>
          )}
        </Box>
      </DocViewer>
    </Box>
  );
}
