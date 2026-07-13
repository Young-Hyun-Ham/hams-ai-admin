'use client';

import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Popover,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { Cached, Close, FileUploadOutlined } from '@mui/icons-material';
import { format } from 'date-fns';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  KeyboardSensor,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useTranslation } from 'react-i18next';
import { NodeNextRequest } from 'next/dist/server/base-http/node';

import { getFileType } from '../../../../utils/moduleUtil';

import type {
  EsopMenuTreeItemProps,
  ModuleTableProps,
  ChunkProps,
  ChunkCardReq,
  ChunkListReqOrder,
} from '@/lib/types/chunk';

import { ChunkCard } from '@/app/knowledge/chunks/[stream]/[module]/components/ChunkCard';
import {
  AttachmentPreviewForDocument,
  AttachmentPreviewForUI,
} from '@/app/knowledge/chunks/[stream]/[module]/man/[id]/components/AttachmentPreview';
import FilterChipMenu from '@/app/knowledge/chunks/[stream]/[module]/man/[id]/components/FilterChipMenu';
import { chunkService } from '@/lib/api/services/chunkService';
import MenuTree from '@/app/knowledge/chunks/[stream]/[module]/sop/[id]/components/MenuTree';
import InputWithLabel from '@/components/common/Input';
import { COLORS } from '@/lib/theme';
import { useModuleStore } from '@/app/knowledge/chunks/utils/moduleStore';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import AIProcessIcon from '@/assets/icon-ai-process.svg';
import { useBSAStore } from '@/lib/store/bsaStore';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';

function findIndexPath(
  nodes: EsopMenuTreeItemProps[],
  targetId: string,
  acc: number[] = [],
): number[] | null {
  for (const n of nodes) {
    const nextAcc = [...acc, n.index];
    if (n.id === targetId) return nextAcc;
    if (n.children?.length) {
      const found = findIndexPath(n.children, targetId, nextAcc);
      if (found) return found;
    }
  }
  return null;
}

function isChunkChanged(chunk: ChunkProps, chunks: ChunkProps[]): boolean {
  const base = chunks.find((c) => c.progressId === chunk.progressId);
  if (!base) return true;
  if (
    chunk.title !== base.title ||
    chunk.content !== base.content ||
    chunk.attachedFile !== base.attachedFile
  ) {
    return true;
  }
  return (chunk.attachedFile ?? []).some(
    (a, i) => a.description !== (base.attachedFile ?? [])[i]?.description,
  );
}

type ModuleEditProps = {
  idParam: string | undefined;
  streamParam: string | undefined;
  moduleParam: string | undefined;
  setLoading: (loading: boolean) => void;
  selectedData: ModuleTableProps | null;
  selectedTreeItem: EsopMenuTreeItemProps | null;
  handleClickMenu: (item: EsopMenuTreeItemProps | null) => void;
  menuTree: EsopMenuTreeItemProps[];
  onNext?: () => void;
};

export default function ModuleChunkEdit({
  idParam,
  streamParam,
  moduleParam,
  setLoading,
  selectedData,
  selectedTreeItem,
  handleClickMenu,
  menuTree,
  onNext,
}: ModuleEditProps) {
  const { t } = useTranslation(); // i18n
  const chunks = useModuleStore((s) => s.chunks);
  const setChunks = useModuleStore((s) => s.setChunks);
  const setSelectedChunk = useModuleStore((s) => s.setSelectedChunk);
  const selectedChunk = useModuleStore((s) => s.selectedChunk);
  const updateChunk = useModuleStore((s) => s.updateChunk);
  const addChunk = useModuleStore((s) => s.addChunk);
  const removeChunk = useModuleStore((s) => s.removeChunk);
  const docViewerOpen = useBSAStore((s) => s.docViewerOpen);
  // const cleanupNewEmptyChunks = useModuleStore((s) => s.cleanupNewEmptyChunks);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [savedPreviewUrls, setSavedPreviewUrls] = useState<string[]>([]);
  const prevObjectUrlsRef = useRef<string[]>([]);
  const baseChunk = chunks.find(
    (c) => c.progressId === selectedChunk?.progressId,
  );
  const [draftChunk, setDraftChunk] = useState<ChunkProps | null>(null);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scheduleFlush = (next: ChunkProps) => {
    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      setSelectedChunk(next);
    }, 300);
  };
  const { showSnackbar } = useAlert();

  // Only regenerate preview URLs when the attached files actually change
  const currentFiles = useMemo(() => {
    const attached = draftChunk?.attachedFile ?? [];
    return attached.map((a) => a.file as File);
  }, [draftChunk?.attachedFile]);
  const filesSignature = useMemo(() => {
    return currentFiles
      .map((f) => `${f.name}:${f.size}:${f.lastModified}`)
      .join('|');
  }, [currentFiles]);

  // Keep latest files in a ref to avoid effect dependency on array identity
  const latestFilesRef = useRef<File[]>([]);
  useEffect(() => {
    latestFilesRef.current = currentFiles;
  }, [currentFiles]);

  useEffect(() => {
    // Cleanup previous object URLs
    prevObjectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    prevObjectUrlsRef.current = [];
    const files = latestFilesRef.current;
    if (files.length === 0) {
      queueMicrotask(() => {
        setPreviewUrls([]);
      });
      return;
    }
    let cancelled = false;
    const run = () => {
      const urls = files.map((f) => URL.createObjectURL(f));
      if (!cancelled) {
        prevObjectUrlsRef.current = urls;
        queueMicrotask(() => {
          setPreviewUrls(urls);
        });
      }
    };
    run();
    return () => {
      cancelled = true;
      prevObjectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      prevObjectUrlsRef.current = [];
    };
  }, [filesSignature]);
  useEffect(() => {
    if (!selectedChunk) {
      queueMicrotask(() => {
        setSavedPreviewUrls([]);
      });
      return;
    }
    const files = (baseChunk?.attachedFile ?? []).map((a) => a.file);
    const urls = files.map((f) => URL.createObjectURL(f));
    queueMicrotask(() => {
      setSavedPreviewUrls(urls);
    });
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [chunks, selectedChunk, baseChunk]);
  useEffect(() => {
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    // Use microtask boundary to avoid cascading renders in React 19
    queueMicrotask(() => {
      if (!selectedChunk) {
        setDraftChunk(null);
        return;
      }
      setDraftChunk({ ...selectedChunk });
    });
  }, [selectedChunk]);

  const [filter, setFilter] = useState<string[]>(['INI', 'EDT', 'EMB']);
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);
  const [isDragMode, setIsDragMode] = useState(false);
  const [promptAnchorEl, setPromptAnchorEl] = useState<HTMLElement | null>(
    null,
  );
  const isPromptOpen = Boolean(promptAnchorEl);
  const openPrompt = useCallback(
    (e: React.MouseEvent<HTMLElement>) =>
      setPromptAnchorEl(e.currentTarget as HTMLElement),
    [],
  );
  const closePrompt = useCallback(() => setPromptAnchorEl(null), []);
  const visibleChunks =
    filter.length === 0
      ? []
      : chunks
          .filter((c) => filter.includes(c.status))
          .filter((c) => {
            if (normalizedQuery === '') return true;
            return (
              c.title.toLowerCase().includes(normalizedQuery) ||
              c.progressId.toLowerCase().includes(normalizedQuery)
            );
          });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  // Keep selected grid to max 2 cols, collapse to 1 if too narrow
  const selectedGridRef = useRef<HTMLDivElement | null>(null);
  const [selectedGridCols, setSelectedGridCols] = useState<number>(2);
  useEffect(() => {
    if (!selectedChunk) return;
    const el = selectedGridRef.current;
    if (!el) return;
    const gapPx = 12; // gap={1.5} → theme.spacing(1.5)=12px
    const minPerTrackPx = 140; // 2컬럼일 때 각 트랙 최소 허용 폭
    const observer = new ResizeObserver(() => {
      const width = el.clientWidth;
      const perTrackIfTwo = (width - gapPx) / 2;
      setSelectedGridCols(perTrackIfTwo >= minPerTrackPx ? 2 : 1);
    });
    observer.observe(el);
    // Initial measure
    const width = el.clientWidth;
    const perTrackIfTwo = (width - gapPx) / 2;
    setSelectedGridCols(perTrackIfTwo >= minPerTrackPx ? 2 : 1);
    return () => observer.disconnect();
  }, [selectedChunk]);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      // find dragged & target
      const draggedChunk = chunks.find((c) => c.progressId === active.id);
      const targetChunk = chunks.find((c) => c.progressId === over.id);
      if (!draggedChunk || !targetChunk) return;

      let updatedChunks = [...chunks];

      // CASE 1: same parent
      const oldIndex = chunks.findIndex(
        (c) => c.progressId === draggedChunk.progressId,
      );
      const newIndex = chunks.findIndex(
        (c) => c.progressId === targetChunk.progressId,
      );

      let targetElementID = updatedChunks[newIndex].elementId;

      if (newIndex > 0) targetElementID = updatedChunks[newIndex - 1].elementId;
      if (draggedChunk.elementId === targetElementID) {
        updatedChunks = arrayMove(chunks, oldIndex, newIndex);
        updatedChunks = updatedChunks.map((item, i, arr) => {
          const siblings = arr.filter((c) => c.elementId === item.elementId);
          const newOrder =
            siblings.findIndex((c) => c.progressId === item.progressId) + 1;
          return { ...item, order: newOrder };
        });
      }

      // CASE 2: different parent
      else {
        // change element ID
        updatedChunks = updatedChunks.map((item) => {
          if (item.progressId === draggedChunk.progressId) {
            return { ...item, elementId: targetElementID };
          }
          return item; // keep others unchanged
        });

        updatedChunks = arrayMove(updatedChunks, oldIndex, newIndex);
        updatedChunks = updatedChunks.map((item, i, arr) => {
          const siblings = arr.filter((c) => c.elementId === item.elementId);
          const newOrder =
            siblings.findIndex((c) => c.progressId === item.progressId) + 1;
          return { ...item, order: newOrder };
        });
      }
      if (idParam) {
        setChunks(updatedChunks);

        // Save to backend
        try {
          setLoading(true);

          const requestBody: ChunkListReqOrder[] = updatedChunks.map((c) => ({
            ten_id: '1000',
            stg_id: 'DEV',
            docu_fil_id: idParam,
            elem_id: c.elementId,
            chnk_id: c.progressId,
            chnk_ord_nr: c.order,
            upd_usr_id: '',
            sec_ofc_id: '',
          }));
          const res = await chunkService.updChunkCardOrder(requestBody);
        } catch (err) {
          console.error('Failed to save:', err);
          setChunks(chunks); // rollback
          setLoading(false);
        } finally {
          setLoading(false);
        }
      }
    },
    [chunks, setChunks],
  );

  const handleSave = useCallback(
    async (updated_chunk: ChunkProps) => {
      if (idParam && streamParam && moduleParam) {
        try {
          setLoading(true);
          const requestBody: ChunkCardReq = {
            ten_id: '1000',
            stg_id: 'DEV',
            docu_fil_id: idParam,
            elem_id: updated_chunk.elementId,
            chnk_id: updated_chunk.progressId,
            chnk_ord_nr: updated_chunk.order,
            strm_cd: streamParam,
            mod_cd: moduleParam,
            chnk_ti_cntn: updated_chunk.title,
            chnk_txt_val: updated_chunk.content,
            chnk_sts_cd: updated_chunk.status,
            cre_usr_id: 'ADM',
            upd_usr_id: 'ADM',
            sec_ofc_id: 'ADM',
          };
          const res = await chunkService.creUpdChunkCard(requestBody);

          updated_chunk = {
            ...updated_chunk,
            progressId: res.chnk_id,
            title: res.chnk_ti_cntn,
            content: res.chnk_txt_val,
            order: res.chnk_ord_nr,
          };

          let isNew = false;
          const newChunks = chunks.map((item) => {
            if (item.progressId === '') {
              isNew = true;
              return updated_chunk;
            }
            return item;
          });
          if (isNew) {
            setChunks(newChunks);
          } else {
            updateChunk(updated_chunk);
          }

          setSelectedChunk(updated_chunk);
        } catch (err) {
          console.error('Failed to save:', err);
          showSnackbar('error', 'Cannot Save');
          setLoading(false);
        } finally {
          setLoading(false);
        }
      }
    },
    [updateChunk, setSelectedChunk, chunks, showSnackbar],
  );

  const handleDelete = useCallback(
    async (delete_chunk: ChunkProps) => {
      if (idParam && streamParam && moduleParam) {
        try {
          setLoading(true);
          if (!delete_chunk.isNew) {
            const requestBody: ChunkCardReq = {
              ten_id: '1000',
              stg_id: 'DEV',
              docu_fil_id: idParam,
              elem_id: delete_chunk.elementId,
              chnk_id: delete_chunk.progressId,
              chnk_ord_nr: delete_chunk.order,
              strm_cd: streamParam,
              mod_cd: moduleParam,
              chnk_ti_cntn: delete_chunk.title,
              chnk_txt_val: delete_chunk.content,
              chnk_sts_cd: delete_chunk.status,
              cre_usr_id: 'ADM',
              upd_usr_id: 'ADM',
              sec_ofc_id: 'ADM',
            };
            const res = await chunkService.deleteChunkCard(
              requestBody,
              idParam,
            );
          }
          removeChunk(delete_chunk.progressId);
        } catch (err) {
          console.error('Failed to save:', err);
          showSnackbar('error', 'Cannot Delete');
          setLoading(false);
        } finally {
          setLoading(false);
        }
      }
    },
    [removeChunk, showSnackbar],
  );

  function handleSelectChunk(chunk: ChunkProps) {
    if (chunk) {
      if (
        selectedChunk != null &&
        (selectedChunk.isNew || isChunkChanged(selectedChunk, chunks))
      ) {
        showSnackbar('warning', t('You need to Save first !!!'));
      } else {
        setSelectedChunk(chunk);
      }
    }
  }

  function SortableChunkItem({ chunk }: { chunk: ChunkProps }) {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: chunk.progressId });
    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      zIndex: isDragging ? 1 : 0,
    } as React.CSSProperties;
    return (
      <Box ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <ChunkCard
          key={chunk.progressId}
          chunk={chunk}
          showProgressId={selectedData?.docu_fil_ctgy_cd !== 'SOP'}
          selected={selectedChunk?.progressId === chunk.progressId}
          onSelect={setSelectedChunk}
          onDelete={(c) => handleDelete(c)}
          disableClick={isDragMode}
          disableActions={isDragMode}
          type={'edit'}
        />
      </Box>
    );
  }

  // if DocViewerOpen, set MenuCollapsed to true
  useEffect(() => {
    if (docViewerOpen) {
      queueMicrotask(() => {
        setIsMenuCollapsed(true);
      });
    }
  }, [docViewerOpen]);

  return (
    <>
      <Box
        aria-label="Menu Tree"
        aria-expanded={!isMenuCollapsed}
        borderRight={1}
        borderColor={COLORS.blueGrey[100]}
        flex={`0 0 ${isMenuCollapsed ? '46px' : '264px'}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minHeight: 0,
          transition: 'width 240ms ease-in-out',
          willChange: 'width',
        }}
      >
        <Box
          display={'flex'}
          alignItems={'center'}
          gap={0.5}
          px={0.5}
          py={1}
          borderBottom={isMenuCollapsed ? 0 : 1}
          borderColor={COLORS.blueGrey[100]}
        >
          <IconButton
            aria-label={
              isMenuCollapsed ? 'Expand Menu Tree' : 'Collapse Menu Tree'
            }
            onClick={() => setIsMenuCollapsed((prev) => !prev)}
          >
            {isMenuCollapsed ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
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
            {t('Process')}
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
            selectedId={selectedTreeItem?.id}
            onSelect={(_, item) => handleClickMenu(item)}
            enableFolding={
              getFileType(selectedData ? selectedData.docu_fil_nm : '') === 'ui'
            }
          />
        </Box>
      </Box>
      <Box
        /*
         * 청크 리스트 영역: 편집 화면이 열려 있을 때 비율(예: 40%)로 공간을 차지하고,
         * 최소 2컬럼(184px * 2 + gap 12px) 보장. 편집 화면이 없을 때는 가용 영역을 모두 사용.
         */
        flexGrow={selectedChunk ? 3 : 1}
        flexBasis={selectedChunk ? 0 : 'auto'}
        p={2}
        borderRight={selectedChunk ? 1 : 0}
        borderColor={COLORS.blueGrey[100]}
        sx={{
          overflow: 'auto',
          minHeight: 0,
          // 2컬럼(184*2) + gap(12) + 좌우 padding(16*2)
          // minWidth: selectedChunk ? "calc(184px * 2 + 12px + 32px)" : undefined,
          minWidth: '184px',
        }}
      >
        <Box
          display={'flex'}
          alignItems={'center'}
          gap={0.5}
          justifyContent={'space-between'}
        >
          <Typography fontSize={14} fontWeight={500} color="text.primary">
            {findIndexPath(menuTree, selectedTreeItem?.id ?? '')?.join('.') +
              '. ' +
              selectedTreeItem?.label}
          </Typography>
          <Box display={'flex'} alignItems={'center'} gap={0.5}>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={isDragMode}
                  onChange={(_, checked) => setIsDragMode(checked)}
                  disabled={selectedChunk != null}
                />
              }
              label={t('Drag & Drop')}
              sx={{
                mr: 0,
                '& .MuiFormControlLabel-label': {
                  fontSize: 12,
                  fontWeight: 500,
                  color: 'text.primary',
                },
                display: 'none',
              }}
            />
            {!selectedChunk && (
              <>
                <FilterChipMenu filter={filter} setFilter={setFilter} />
                <InputWithLabel
                  noLabel
                  variant="outlined"
                  size="small"
                  placeholder={t('Search')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </>
            )}
          </Box>
        </Box>
        <Box
          mt={1.5}
          display={'grid'}
          gap={1.5}
          aria-label="Chunks"
          ref={selectedGridRef}
          sx={{
            gridTemplateColumns: selectedChunk
              ? `repeat(${docViewerOpen ? 1 : selectedGridCols}, 1fr)`
              : 'repeat(6, 1fr)',
          }}
        >
          {/* <ChunkCard
            type={'new'}
            chunk={
              {
                $name: 'PROPS_DOCS',
                title: '',
                content: '',
                status: 'EDT',
                statusName: 'Edited',
                progressId: '',
                elementId: selectedTreeItem ? selectedTreeItem.id : '',
                order: -1,
                attachedFile: [],
                embeddingAt: null,
                updatedAt: new Date(),
                createdAt: new Date(),
                isNew: true,
              } as ChunkProps
            }
            onSelect={(newChunk: ChunkProps) => {
              if (
                selectedChunk != null &&
                (selectedChunk.isNew || isChunkChanged(selectedChunk, chunks))
              ) {
                showSnackbar('warning', t('You need to Save first !!!'));
              } else {
                addChunk(newChunk);
                setSelectedChunk(newChunk);
              }
            }}
          /> */}
          {isDragMode ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={visibleChunks.map((c) => c.progressId)}
                strategy={rectSortingStrategy}
              >
                {visibleChunks.map((chunk) => (
                  <SortableChunkItem key={chunk.progressId} chunk={chunk} />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            visibleChunks.map((chunk) => {
              return (
                <ChunkCard
                  key={chunk.progressId}
                  chunk={chunk}
                  showProgressId={selectedData?.docu_fil_ctgy_cd !== 'SOP'}
                  selected={selectedChunk?.progressId === chunk.progressId}
                  onSelect={() => handleSelectChunk(chunk)}
                  onDelete={(c) => handleDelete(c)}
                  type={'edit'}
                />
              );
            })
          )}
        </Box>
      </Box>
      {selectedChunk && (
        <Box
          /* 편집 화면: 청크 리스트 대비 비율(예: 70%)로 공간 차지 */
          flexGrow={7}
          flexBasis={0}
          display={'flex'}
          p={2}
          gap={2}
          sx={{ minHeight: 0 }}
        >
          <Box flex={1} display={'flex'} flexDirection={'column'} gap={1}>
            <Box
              display={'flex'}
              justifyContent={'space-between'}
              alignItems={'center'}
            >
              <Typography fontSize={14} fontWeight={500} color="text.primary">
                {t('Edit Data')}
              </Typography>
              <Box>
                {/* <Box
                  onClick={openPrompt}
                  display={'flex'}
                  alignItems={'center'}
                  gap={0.5}
                  px={1.5}
                  py={0.5}
                  sx={{
                    border: '1px solid transparent',
                    borderRadius: '6px',
                    background: `linear-gradient(${alpha(
                      COLORS.primary.states.focus,
                      isPromptOpen ? 0.12 : 0,
                    )}, ${alpha(
                      COLORS.primary.states.focus,
                      isPromptOpen ? 0.12 : 0,
                    )}) padding-box, linear-gradient(${COLORS.common.white}, ${
                      COLORS.common.white
                    }) padding-box, ${COLORS.gradient.secondary} border-box`,
                    cursor: 'pointer',
                  }}
                >
                  <AIProcessIcon />
                  <Typography
                    fontSize={13}
                    fontWeight={500}
                    sx={{
                      background: COLORS.gradient.secondary,
                      backgroundClip: 'text',
                      textFillColor: 'transparent',
                    }}
                  >
                    PROMPT
                  </Typography>
                </Box> */}
                <Popover
                  open={isPromptOpen}
                  anchorEl={promptAnchorEl}
                  onClose={closePrompt}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  sx={{ zIndex: 2100 }}
                  slotProps={{
                    paper: {
                      elevation: 1,
                      sx: {
                        width: '560px',
                        border: 1,
                        borderColor: COLORS.blueGrey[100],
                        borderRadius: 2,
                        bgcolor: COLORS.common.white,
                        overflow: 'visible',
                      },
                    },
                  }}
                >
                  <Box
                    display={'flex'}
                    alignItems={'center'}
                    gap={0.5}
                    p={'12px 16px 8px 16px'}
                  >
                    <AIProcessIcon />
                    <Typography
                      fontSize={16}
                      fontWeight={500}
                      sx={{
                        background: COLORS.gradient.secondary,
                        backgroundClip: 'text',
                        textFillColor: 'transparent',
                      }}
                    >
                      {t('Prompt')}
                    </Typography>
                  </Box>
                  <Box
                    borderTop={1}
                    borderBottom={1}
                    borderColor={COLORS.blueGrey[100]}
                    p={2}
                    gap={1.5}
                    display={'flex'}
                    flexDirection={'column'}
                  >
                    <Box
                      display={'flex'}
                      flexDirection={'column'}
                      p={2}
                      fontSize={14}
                      fontWeight={500}
                      bgcolor={COLORS.grey[100]}
                      borderRadius={2}
                    >
                      <p>
                        {t(
                          'Please extract the following meta items using the corresponding chunk data.',
                        )}
                      </p>
                      <p>semantic_title</p>
                      <p>semantic_summary</p>
                      <p>semantic_chunk</p>
                    </Box>
                    <Box display={'flex'} flexDirection={'column'}>
                      <Typography
                        variant="caption"
                        color={'text.primary'}
                        lineHeight={1.3}
                        fontWeight={500}
                        m={'2px'}
                      >
                        {t('Add Prompt')}
                      </Typography>
                      <TextField
                        placeholder={t(
                          'Enter additional desired prompts for each user',
                        )}
                        sx={{
                          '& .MuiInputBase-root': {
                            padding: '6px 12px',
                          },
                          '& .MuiOutlinedInput-root': {
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            fontSize: '13px',
                            backgroundColor: 'white',
                          },
                        }}
                        multiline
                        rows={10}
                      />
                    </Box>
                  </Box>
                  <Box
                    display={'flex'}
                    gap={1}
                    justifyContent={'end'}
                    p={'8px 16px'}
                  >
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{
                        color: 'text.primary',
                        borderColor: 'text.primary',
                      }}
                      onClick={closePrompt}
                    >
                      {t('CANCEL')}
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={closePrompt}
                    >
                      {t('ADD')}
                    </Button>
                  </Box>
                </Popover>
              </Box>
            </Box>
            <Box
              flex={1}
              border={2}
              borderColor={'primary.main'}
              borderRadius={2}
              display={'flex'}
              flexDirection={'column'}
              sx={{ minHeight: 0 }}
            >
              <Box
                flex={1}
                display={'flex'}
                flexDirection={'column'}
                gap={2}
                p={1.5}
                sx={{
                  borderRadius: '8px 8px 0px 0px',
                  background: 'linear-gradient(180deg, #FFF 0%, #F7F6FF 100%)',
                  overflow: 'auto',
                }}
              >
                <InputWithLabel
                  label={t('Title')}
                  value={draftChunk?.title ?? ''}
                  maxLengthInput={1000}
                  onChange={(e) => {
                    if (!draftChunk) return;
                    const next = {
                      ...draftChunk,
                      title: e.target.value,
                    } as ChunkProps;
                    setDraftChunk(next);
                    scheduleFlush(next);
                  }}
                />
                {selectedData?.docu_fil_ctgy_cd == 'UIC' && (
                  <InputWithLabel
                    label={t('Program ID')}
                    value={draftChunk?.progressId ?? ''}
                    disabled
                  />
                )}
                <Box display={'flex'} flexDirection={'column'}>
                  <Typography
                    variant="caption"
                    color={'text.primary'}
                    lineHeight={1.3}
                    fontWeight={500}
                    m={'2px'}
                  >
                    {t('Content')}
                  </Typography>
                  <TextField
                    value={draftChunk?.content ?? ''}
                    sx={{
                      '& .MuiInputBase-root': {
                        padding: '6px 12px',
                      },
                      '& .MuiOutlinedInput-root': {
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: '13px',
                        backgroundColor: 'white',
                      },
                    }}
                    onChange={(e) => {
                      if (!draftChunk) return;
                      const next = {
                        ...draftChunk,
                        content: e.target.value,
                      } as ChunkProps;
                      setDraftChunk(next);
                      scheduleFlush(next);
                    }}
                    multiline
                  />
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<FileUploadOutlined sx={{ fontSize: 20 }} />}
                  sx={{
                    fontSize: 14,
                    lineHeight: 1.4,
                    width: 'fit-content',
                    textTransform: 'none',
                    color: 'text.primary',
                    borderColor: 'text.primary',
                  }}
                  disabled
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t('Attach File')}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (!files.length || !draftChunk) return;
                    const newAttachments = files.map((file) => ({
                      file,
                      description: '',
                    }));
                    const updated: ChunkProps = {
                      ...draftChunk,
                      attachedFile: [
                        ...(draftChunk.attachedFile ?? []),
                        ...newAttachments,
                      ],
                    };
                    setDraftChunk(updated);
                    scheduleFlush(updated);
                    e.currentTarget.value = '';
                  }}
                />
                {previewUrls.length > 0 && (
                  <Box gap={1} display={'flex'} flexDirection={'column'}>
                    {previewUrls.map((url, idx) =>
                      selectedData?.docu_fil_nm.includes('.pdf') ? (
                        <AttachmentPreviewForDocument
                          key={`attachment-edit-${idx}`}
                          url={url}
                          index={idx}
                          mode="edit"
                          description={
                            draftChunk?.attachedFile?.[idx]?.description ?? ''
                          }
                          fileName={draftChunk?.attachedFile?.[idx]?.file?.name}
                          onChangeDescription={(value) => {
                            if (!draftChunk) return;
                            const updated: ChunkProps = {
                              ...draftChunk,
                              attachedFile: (draftChunk.attachedFile ?? []).map(
                                (a, i) =>
                                  i === idx ? { ...a, description: value } : a,
                              ),
                            };
                            setDraftChunk(updated);
                            scheduleFlush(updated);
                          }}
                          onRemove={() => {
                            if (!draftChunk) return;
                            const updated: ChunkProps = {
                              ...draftChunk,
                              attachedFile: (
                                draftChunk.attachedFile ?? []
                              ).filter((_, i) => i !== idx),
                            };
                            setDraftChunk(updated);
                            scheduleFlush(updated);
                          }}
                        />
                      ) : (
                        <AttachmentPreviewForUI
                          key={`attachment-ui-edit-${idx}`}
                          url={url}
                          index={idx}
                          mode="edit"
                          description={
                            draftChunk?.attachedFile?.[idx]?.description ?? ''
                          }
                          fileName={draftChunk?.attachedFile?.[idx]?.file?.name}
                          onRemove={() => {
                            if (!draftChunk) return;
                            const updated: ChunkProps = {
                              ...draftChunk,
                              attachedFile: (
                                draftChunk.attachedFile ?? []
                              ).filter((_, i) => i !== idx),
                            };
                            setDraftChunk(updated);
                            scheduleFlush(updated);
                          }}
                        />
                      ),
                    )}
                  </Box>
                )}
              </Box>
              <Box
                display={'flex'}
                justifyContent={'space-between'}
                alignItems={'center'}
                px={2}
                py={1}
              >
                <Typography
                  fontSize={12}
                  fontWeight={400}
                  color={COLORS.blueGrey[200]}
                  display={'flex'}
                  alignItems={'center'}
                  gap={0.5}
                >
                  <Cached sx={{ fontSize: 16 }} />
                  {selectedChunk.updatedAt
                    ? format(selectedChunk.updatedAt, 'yyyy-MM-dd HH:mm:ss')
                    : ''}
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  disabled={
                    !selectedChunk.isNew &&
                    !isChunkChanged(selectedChunk, chunks)
                  }
                  onClick={() => {
                    const updated = {
                      ...selectedChunk,
                      status: 'EDT',
                      statusName: 'Edited',
                      updatedAt: new Date(),
                      isNew: false,
                    } as ChunkProps;
                    console.log(updated);
                    handleSave(updated);
                  }}
                >
                  {t('Save')}
                </Button>
              </Box>
            </Box>
          </Box>
          {!selectedChunk.isNew && (
            <Box
              flex={1}
              display={'flex'}
              flexDirection={'column'}
              gap={1}
              sx={{ minHeight: 0 }}
            >
              <Box
                display={'flex'}
                justifyContent={'space-between'}
                alignItems={'center'}
              >
                <Typography fontSize={14} fontWeight={500} color="text.primary">
                  {t('Current Data')}
                </Typography>
                <Box display={'flex'} alignItems={'center'} gap={0.5}>
                  <Typography
                    fontSize={12}
                    fontWeight={400}
                    color={COLORS.blueGrey[200]}
                    display={'flex'}
                    alignItems={'center'}
                    gap={0.5}
                  >
                    <Cached sx={{ fontSize: 16 }} />
                    {selectedChunk.embeddingAt
                      ? format(selectedChunk.embeddingAt, 'yyyy-MM-dd HH:mm:ss')
                      : ''}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setSelectedChunk(null)}
                  >
                    <Close sx={{ fontSize: 16 }} />
                  </IconButton>
                </Box>
              </Box>
              <Box
                flex={1}
                bgcolor={COLORS.grey[100]}
                borderRadius={2}
                display={'flex'}
                flexDirection={'column'}
                px={2}
                py={1.5}
                gap={1}
                sx={{ overflow: 'auto' }}
              >
                <Typography fontSize={14} fontWeight={500} color="text.primary">
                  {
                    chunks.find(
                      (c) => c.progressId === selectedChunk.progressId,
                    )?.title
                  }
                </Typography>
                <Typography
                  fontSize={12}
                  fontWeight={400}
                  whiteSpace={'pre-line'}
                >
                  {
                    chunks.find(
                      (c) => c.progressId === selectedChunk.progressId,
                    )?.content
                  }
                </Typography>
                {savedPreviewUrls.length > 0 && (
                  <Box
                    gap={1}
                    display={'flex'}
                    flexDirection={'column'}
                    mt={0.5}
                  >
                    {savedPreviewUrls.map((url, idx) =>
                      selectedData?.docu_fil_nm.includes('.pdf') ? (
                        <AttachmentPreviewForDocument
                          key={`saved-${url}-${idx}`}
                          url={url}
                          index={idx}
                          mode="read"
                          description={
                            chunks.find(
                              (c) => c.progressId === selectedChunk.progressId,
                            )?.attachedFile?.[idx]?.description ?? ''
                          }
                          fileName={
                            chunks.find(
                              (c) => c.progressId === selectedChunk.progressId,
                            )?.attachedFile?.[idx]?.file instanceof File
                              ? (
                                  chunks.find(
                                    (c) =>
                                      c.progressId === selectedChunk.progressId,
                                  )?.attachedFile?.[idx]?.file as File
                                ).name
                              : undefined
                          }
                        />
                      ) : (
                        <AttachmentPreviewForUI
                          key={`saved-ui-${url}-${idx}`}
                          url={url}
                          index={idx}
                          fileName={
                            chunks.find(
                              (c) => c.progressId === selectedChunk.progressId,
                            )?.attachedFile?.[idx]?.file instanceof File
                              ? (
                                  chunks.find(
                                    (c) =>
                                      c.progressId === selectedChunk.progressId,
                                  )?.attachedFile?.[idx]?.file as File
                                ).name
                              : undefined
                          }
                        />
                      ),
                    )}
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </Box>
      )}
      <FooterArea>
        {selectedChunk ? (
          <Button size="small" variant="contained" onClick={onNext}>
            {t('Next')}
          </Button>
        ) : null}
      </FooterArea>
    </>
  );
}
