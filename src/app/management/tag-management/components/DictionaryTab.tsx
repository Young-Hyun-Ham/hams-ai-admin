'use client';

import React, {
  useState,
  useMemo,
  useCallback,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useRef,
} from 'react';
import {
  Box,
  Button,
  IconButton,
  Typography,
  Chip,
  Paper,
  InputBase,
  Stack,
  SelectChangeEvent,
} from '@mui/material';
import {
  FileUpload as FileUploadIcon,
  Add as AddIcon,
  DeleteOutline as DeleteOutlineIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowRight as KeyboardArrowRightIcon,
} from '@mui/icons-material';
import { AgGridReact, CustomCellRendererProps } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { ColDef } from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import SectionArea from '@/components/common/SectionArea';
import GridPagination from '@/components/GridPagination/GridPagination';
import useAlert from '@/lib/hooks/useAlert';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { tagService } from '@/lib/api/services/tagService';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

interface TagRow {
  id: string;
  seq: number;
  mainword: string;
  description: string;
  synonyms: { id: string; seq: number; name: string }[];
}

export interface DictionanyTabRef {
  saveData: () => Promise<void>;
}

function FullWidthCellRenderer(props: any) {
  const { data } = props;
  const { handleAddSynonym, handleDeleteSynonym, handleUpdateSynonym, t } =
    props.context;

  const [newSynonym, setNewSynonym] = useState('');
  const [editingSynKey, setEditingSynKey] = useState<string | null>(null);
  const [editingSynName, setEditingSynName] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingSynKey && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingSynKey]);

  const commitSynonymEdit = (synKey: string) => {
    const current = data.synonyms.find(
      (s: any) =>
        (s.id.startsWith('SYN_NEW_') ? s.id : String(s.seq)) === synKey,
    );
    if (editingSynName.trim() && editingSynName.trim() !== current?.name) {
      handleUpdateSynonym(data.masterId, synKey, editingSynName);
    }
    setEditingSynKey(null);
  };

  return (
    <Box
      sx={{
        height: '100%',
        backgroundColor: '#f8fafc',
        borderBottom: '1px solid #f1f5f9',
        pl: '60px',
        pr: '40px',
        display: 'flex',
        flexDirection: 'column',
        gap: 0.2,
      }}
    >
      <Typography
        variant="overline"
        sx={{
          color: '#94a3b8',
          fontWeight: 'bold',
          fontSize: '11px',
          letterSpacing: '0.05em',
        }}
      >
        {t('RELATED WORDS')}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box
          sx={{
            backgroundColor: '#e0e7ff',
            color: '#3730a3',
            px: 1,
            py: 0.5,
            borderRadius: '4px',
            fontWeight: 600,
            fontSize: '12px',
          }}
        >
          {t('Synonym')}
        </Box>
        <Paper
          elevation={0}
          sx={{
            border: '1px solid #e2e8f0',
            px: 1,
            py: 0.5,
            width: 300,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <InputBase
            placeholder={t('Please enter your related Word')}
            value={newSynonym}
            onChange={(e) => setNewSynonym(e.target.value)}
            sx={{ flex: 1, fontSize: '12px', height: '20px' }}
          />
        </Paper>
        <Button
          variant="contained"
          disableElevation
          onClick={() => {
            if (newSynonym.trim()) {
              handleAddSynonym(data.masterId, newSynonym.trim());
              setNewSynonym('');
            }
          }}
          sx={{
            backgroundColor: '#fff',
            color: '#334155',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
            fontWeight: 'bold',
            minWidth: '60px',
            '&:hover': { backgroundColor: '#f1f5f9' },
          }}
        >
          {t('ADD')}
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
        {data.synonyms.map((syn: any) => {
          const synKey = syn.id.startsWith('SYN_NEW_')
            ? syn.id
            : String(syn.seq);
          return editingSynKey === synKey ? (
            <Paper
              key={`editing-${syn.id}-${syn.seq}`}
              elevation={0}
              sx={{
                display: 'flex',
                alignItems: 'center',
                height: '32px',
                px: 1.5,
                borderRadius: '16px',
                border: '1px solid #6366f1',
                backgroundColor: '#fff',
              }}
            >
              <InputBase
                inputRef={inputRef}
                value={editingSynName}
                onChange={(e) => setEditingSynName(e.target.value)}
                onBlur={() => commitSynonymEdit(synKey)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitSynonymEdit(synKey);
                  if (e.key === 'Escape') setEditingSynKey(null);
                }}
                sx={{
                  fontSize: '12px',
                  color: '#6366f1',
                  minWidth: '60px',
                }}
              />
            </Paper>
          ) : (
            <Chip
              key={`${syn.id}-${syn.seq}`}
              label={syn.name}
              onClick={() => {
                setEditingSynKey(synKey);
                setEditingSynName(syn.name);
              }}
              onDelete={() =>
                handleDeleteSynonym(data.masterId, synKey, syn.seq)
              }
              variant="outlined"
              sx={{
                height: '32px',
                borderRadius: '16px',
                backgroundColor: 'white',
                borderColor: '#e2e8f0',
                color: '#6366f1',
                fontWeight: 500,
                fontSize: '12px',
                cursor: 'pointer',
                '& .MuiChip-deleteIcon': {
                  color: '#94a3b8',
                  fontSize: '16px',
                  '&:hover': { color: '#ef4444' },
                },
              }}
            />
          );
        })}
      </Box>
    </Box>
  );
}

const DictionaryTab = forwardRef<
  DictionanyTabRef,
  { onOpenUploadModal: () => void }
>(({ onOpenUploadModal }, ref) => {
  const [rowData, setRowData] = useState<TagRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  // Snapshot of server data — used for change detection in saveData
  const originalDataRef = useRef<TagRow[]>([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [typeOpntions] = useState([
    { label: 'All', value: 'ALL' },
    { label: 'Main Word', value: 'MAIN' },
    { label: 'Synonym', value: 'SYNONYM' },
  ]);
  const [searchText, setSearchText] = useState('');
  const [appliedFilterType, setAppliedFilterType] = useState('ALL');
  const [appliedSearchText, setAppliedSearchText] = useState('');
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(new Set());
  const { t } = useTranslation();
  const [paginationModel, setPaginationModel] = useState({
    page: 1,
    pageSize: 50,
  });
  const { showSnackbar, showAlert, showConfirm } = useAlert();
  const [deletedTagIds, setDeletedTagIds] = useState<string[]>([]);
  const [deletedSynonyms, setDeletedSynonyms] = useState<
    { dmn_tag_id: string; dmn_tag_synm_seq: number }[]
  >([]);

  // ── Fetch data from API ───────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await tagService.getListTags({
        type: appliedFilterType !== 'ALL' ? appliedFilterType : undefined,
        tagName: appliedSearchText || undefined,
        page: paginationModel.page - 1,
        pageSize: paginationModel.pageSize,
      });

      const mapped: TagRow[] = (response.items ?? []).map((item, idx) => ({
        id: item.id,
        seq: idx + 1,
        mainword: item.mainword,
        description: item.description,
        synonyms: (item.synonyms ?? []).map((s) => ({
          id: s.id,
          seq: s.seq,
          name: s.name,
        })),
      }));

      setRowData(mapped);
      originalDataRef.current = mapped.map((r) => ({
        ...r,
        synonyms: r.synonyms.map((s) => ({ ...s })),
      }));
      setTotalCount(response.total ?? 0);
      setDeletedTagIds([]);
      setDeletedSynonyms([]);
      setExpandedRowIds(new Set());
    } catch (error) {
      showSnackbar('error', `Error fetching tags: ${error}`);
    } finally {
      setLoading(false);
    }
  }, [appliedFilterType, appliedSearchText, paginationModel, showSnackbar]);

  useEffect(() => {
    queueMicrotask(() => {
      fetchData();
    });
  }, [fetchData]);

  // ── Save (batch) ──────────────────────────────────────────────────────
  useImperativeHandle(
    ref,
    () => ({
      saveData: async () => {
        const originalMap = new Map(
          originalDataRef.current.map((r) => [r.id, r]),
        );

        const tagsCreate: any[] = [];
        const tagsUpdate: any[] = [];
        const synsCreate: any[] = [];
        const synsUpdate: any[] = [];

        for (const row of rowData) {
          const isNewTag = row.id.startsWith('TAG_NEW_');
          const originalRow = originalMap.get(row.id);

          const origSynMap = originalRow
            ? new Map(originalRow.synonyms.map((s) => [s.seq, s.name]))
            : null;

          const isTagChanged =
            isNewTag ||
            !originalRow ||
            originalRow.mainword !== row.mainword ||
            originalRow.description !== row.description;

          if (isTagChanged && !row.mainword?.trim()) {
            showAlert(
              'error',
              t('Validation Error'),
              t('Main Word cannot be empty.'),
            );
            return;
          }

          // Classify tag
          if (isNewTag) {
            tagsCreate.push({
              dmn_tag_id: row.id,
              dmn_tag_nm: row.mainword || '',
              dmn_tag_des: row.description || '',
              par_dmn_tag_id: '',
            });
          } else if (isTagChanged) {
            tagsUpdate.push({
              dmn_tag_id: row.id,
              dmn_tag_nm: row.mainword || '',
              dmn_tag_des: row.description || '',
              par_dmn_tag_id: '',
            });
          }

          for (const syn of row.synonyms) {
            const isNewSyn = syn.id.startsWith('SYN_NEW_');
            const origName = origSynMap?.get(syn.seq);
            const isSynChanged =
              isNewSyn || origName === undefined || origName !== syn.name;

            if (isSynChanged && !syn.name?.trim()) {
              showAlert(
                'error',
                t('Validation Error'),
                t('Synonym name cannot be empty.'),
              );
              return;
            }

            if (isNewSyn) {
              synsCreate.push({
                dmn_tag_id: row.id,
                dmn_tag_synm_nm: syn.name,
              });
            } else if (isSynChanged) {
              synsUpdate.push({
                dmn_tag_id: row.id,
                dmn_tag_synm_seq: syn.seq || 0,
                dmn_tag_synm_nm: syn.name,
              });
            }
          }
        }

        const payload = {
          tags: {
            create: tagsCreate,
            update: tagsUpdate,
            delete_ids: deletedTagIds,
          },
          synonyms: {
            create: synsCreate,
            update: synsUpdate,
            delete: deletedSynonyms,
          },
        };

        const hasChanges =
          tagsCreate.length > 0 ||
          tagsUpdate.length > 0 ||
          deletedTagIds.length > 0 ||
          synsCreate.length > 0 ||
          synsUpdate.length > 0 ||
          deletedSynonyms.length > 0;

        if (!hasChanges) {
          showAlert('info', t('No Changes'), t('No changes to save.'));
          return;
        }

        setLoading(true);
        try {
          await tagService.batchTags(payload);
          showSnackbar('success', 'Save complete.');
          await fetchData();
        } catch (error) {
          showSnackbar('error', `Error: ${error}`);
        } finally {
          setLoading(false);
        }
      },
    }),
    [
      deletedTagIds,
      deletedSynonyms,
      rowData,
      fetchData,
      showAlert,
      showSnackbar,
    ],
  );

  const toggleExpand = useCallback((id: string) => {
    setExpandedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const getSynKey = useCallback(
    (syn: { id: string; seq: number }) =>
      syn.id.startsWith('SYN_NEW_') ? syn.id : String(syn.seq),
    [],
  );

  // Flatten master + expanded detail rows for AG Grid
  const displayRowData = useMemo(() => {
    const result: any[] = [];
    rowData.forEach((row) => {
      result.push({ ...row, rowType: 'master' });
      if (expandedRowIds.has(row.id)) {
        result.push({ ...row, rowType: 'detail', masterId: row.id });
      }
    });
    return result;
  }, [rowData, expandedRowIds]);

  const handleAddSynonym = useCallback(
    (parentId: string, newSynonymName: string) => {
      setRowData((prev) =>
        prev.map((row) => {
          if (row.id === parentId) {
            return {
              ...row,
              synonyms: [
                ...row.synonyms,
                { id: `SYN_NEW_${Date.now()}`, seq: 0, name: newSynonymName },
              ],
            };
          }
          return row;
        }),
      );
    },
    [],
  );

  const handleDeleteSynonym = useCallback(
    (parentId: string, synKey: string, synonymSeq?: number) => {
      if (!synKey.startsWith('SYN_NEW_')) {
        const seq = synonymSeq ?? 0;
        setDeletedSynonyms((prev) => [
          ...prev,
          { dmn_tag_id: parentId, dmn_tag_synm_seq: seq },
        ]);
      }
      setRowData((prev) =>
        prev.map((row) => {
          if (row.id === parentId) {
            return {
              ...row,
              synonyms: row.synonyms.filter(
                (s) =>
                  (s.id.startsWith('SYN_NEW_') ? s.id : String(s.seq)) !==
                  synKey,
              ),
            };
          }
          return row;
        }),
      );
    },
    [],
  );

  const handleDeleteMainTerm = useCallback(
    async (parentId: string) => {
      const confirmed = await showConfirm(
        'Delete TAG',
        t('Are you sure you want to delete this tag?'),
      );
      if (!confirmed) return;

      setLoading(true);
      setRowData((prev) => prev.filter((row) => row.id !== parentId));
      const idsToDelete = !parentId.startsWith('TAG_NEW_') ? [parentId] : [];

      const payload = {
        tags: {
          create: [] as any[],
          update: [] as any[],
          delete_ids: idsToDelete,
        },
        synonyms: {
          create: [] as any[],
          update: [] as any[],
          delete: [] as any[],
        },
      };

      try {
        if (idsToDelete.length > 0) {
          await tagService.batchTags(payload);
        }
        showSnackbar('success', 'Deleted successfully.');
      } catch (error) {
        showSnackbar('error', `Error: ${error}`);
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, t],
  );

  const handleAddMainTerm = useCallback(() => {
    const newId = `TAG_NEW_${Date.now()}`;
    setRowData((prev) => [
      {
        id: newId,
        seq: 0,
        mainword: '',
        description: '',
        synonyms: [],
      },
      ...prev,
    ]);
  }, []);

  const colDefs = useMemo(
    () =>
      [
        {
          field: 'id',
          headerName: t('ID'),
          width: 250,
          cellRenderer: (p: CustomCellRendererProps) => {
            if (p.data.rowType === 'detail') return null;
            const isExpanded = expandedRowIds.has(p.data.id);
            return (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton
                  size="small"
                  onClick={() => toggleExpand(p.data.id)}
                  sx={{ p: 0.5 }}
                >
                  {isExpanded ? (
                    <KeyboardArrowDownIcon sx={{ fontSize: 20 }} />
                  ) : (
                    <KeyboardArrowRightIcon sx={{ fontSize: 20 }} />
                  )}
                </IconButton>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#94a3b8',
                    fontSize: '13px',
                    textDecoration: 'underline',
                  }}
                >
                  {p.data.id}
                </Typography>
              </Box>
            );
          },
          suppressSizeToFit: true,
        },
        {
          field: 'mainword',
          headerName: t('Main Word'),
          flex: 1,
          editable: (p: any) => p.data.rowType === 'master',
          cellStyle: { fontWeight: '700', fontSize: '14px' },
          cellRenderer: (p: any) =>
            p.data.rowType === 'master' ? p.value : null,
        },
        {
          field: 'description',
          headerName: t('Description'),
          flex: 1.5,
          editable: (p: any) => p.data.rowType === 'master',
          cellStyle: { color: '#64748b', fontSize: '14px' },
          cellRenderer: (p: any) =>
            p.data.rowType === 'master' ? p.value : null,
        },
        {
          field: 'synonyms',
          headerName: t('Synonym'),
          width: 120,
          valueGetter: (p: any) =>
            p.data.rowType === 'master'
              ? `${p.data.synonyms?.length || 0}개`
              : '',
          cellClass: 'text-center',
          cellStyle: { textAlign: 'right', paddingRight: '20px' },
        },
        {
          field: 'del',
          headerName: t('Del'),
          width: 80,
          cellRenderer: (p: CustomCellRendererProps) => {
            if (p.data.rowType === 'detail') return null;
            return (
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteMainTerm(p.data.id);
                }}
              >
                <DeleteOutlineIcon
                  fontSize="small"
                  sx={{ color: '#cbd5e1', '&:hover': { color: '#ef4444' } }}
                />
              </IconButton>
            );
          },
          sortable: false,
          filter: false,
          cellClass: 'text-center',
        },
      ] as ColDef[],
    [expandedRowIds, toggleExpand, handleDeleteMainTerm],
  );

  const isFullWidthRow = useCallback((params: any) => {
    return params.rowNode.data.rowType === 'detail';
  }, []);

  const getRowHeight = useCallback((params: any) => {
    if (params.data.rowType === 'detail') return 120;
    return 32;
  }, []);

  const handleSearch = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      setPaginationModel((prev) => ({ ...prev, page: 1 }));
      setAppliedSearchText(searchText);
      setAppliedFilterType(typeFilter);
    },
    [searchText, typeFilter],
  );

  const handleClear = () => {
    setSearchText('');
    setTypeFilter('ALL');
    setPaginationModel((prev) => ({ ...prev, page: 1 }));
    setAppliedSearchText('');
    setAppliedFilterType('ALL');
    setExpandedRowIds(new Set());
  };

  const handleUpdateSynonym = useCallback(
    (parentId: string, synKey: string, newName: string) => {
      if (!newName.trim()) return;
      setRowData((prev) =>
        prev.map((row) => {
          if (row.id === parentId) {
            return {
              ...row,
              synonyms: row.synonyms.map((s) =>
                (s.id.startsWith('SYN_NEW_') ? s.id : String(s.seq)) === synKey
                  ? { ...s, name: newName.trim() }
                  : s,
              ),
            };
          }
          return row;
        }),
      );
    },
    [],
  );

  const onCellValueChanged = useCallback((e: any) => {
    if (e.data.rowType === 'master') {
      setRowData((prev) =>
        prev.map((row) => {
          if (row.id === e.data.id) {
            return { ...row, [e.colDef.field]: e.newValue };
          }
          return row;
        }),
      );
    }
  }, []);

  const onPaginationChange = (page: number, pageSize: number) => {
    setPaginationModel((prev) => {
      const adjustedPage = page < 1 ? 1 : page;
      if (prev.page === adjustedPage && prev.pageSize === pageSize) {
        return prev;
      }
      return {
        page: prev.pageSize !== pageSize ? 1 : adjustedPage,
        pageSize: pageSize,
      };
    });
  };

  const gridContext = useMemo(
    () => ({
      handleAddSynonym,
      handleDeleteSynonym,
      handleUpdateSynonym,
      t,
    }),
    [handleAddSynonym, handleDeleteSynonym, handleUpdateSynonym, t],
  );

  const defaultColDef = useMemo(
    () => ({
      ...defaultGridOptions.defaultColDef,
      sortable: true,
      resizable: true,
    }),
    [],
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <AppLoadingOverlay loading={loading} />
      <SearchArea onSubmit={handleSearch} onReset={handleClear}>
        <SelectWithLabel
          label={t('Type')}
          size="small"
          sx={{ minWidth: 150 }}
          value={typeFilter}
          options={typeOpntions}
          onChange={(e) =>
            setTypeFilter((e as SelectChangeEvent<string>).target.value)
          }
        />

        <InputWithLabel
          size="small"
          label={t('Search')}
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ minWidth: 250 }}
          placeholder={t('Term name or ID search')}
        />
      </SearchArea>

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
              {t('Word')}
              <Box component="span">({totalCount})</Box>
            </Typography>
          </Stack>
          <Stack direction="row" spacing={2}>
            <Button
              variant="text"
              startIcon={<FileUploadIcon sx={{ fontSize: 18 }} />}
              onClick={onOpenUploadModal}
              sx={{
                borderColor: '#e2e8f0',
                color: '#334155',
                textTransform: 'none',
                fontWeight: '500',
                borderRadius: '8px',
                px: 1,
                '&:hover': {
                  borderColor: '#cbd5e1',
                  backgroundColor: '#f8fafc',
                },
              }}
            >
              {t('Import Excel')}
            </Button>
            <Button
              variant="text"
              startIcon={<AddIcon />}
              disableElevation
              onClick={handleAddMainTerm}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '13px',
                color: '#5E5ADB',
                '&:hover': {
                  borderColor: '#c7c7c7',
                  backgroundColor: '#f8f9fa',
                },
              }}
            >
              {t('Add Word')}
            </Button>
          </Stack>
        </Box>
        {/* AG Grid */}
        <Box
          sx={{
            height: 'calc(100vh - 470px)',
            width: '100%',
          }}
        >
          <AgGridReact
            {...defaultGridOptions}
            rowData={displayRowData}
            columnDefs={colDefs}
            defaultColDef={defaultColDef}
            isFullWidthRow={isFullWidthRow}
            fullWidthCellRenderer={FullWidthCellRenderer}
            context={gridContext}
            getRowHeight={getRowHeight}
            getRowId={(p) => `${p.data.id}_${p.data.rowType}`}
            onCellValueChanged={onCellValueChanged}
            stopEditingWhenCellsLoseFocus={true}
            rowSelection={{ mode: 'singleRow' }}
            noRowsOverlayComponentParams={{
              message: t('No Router data'),
            }}
            suppressMovableColumns={true}
          />
        </Box>
        {/* Grid Pagination Component */}
        <GridPagination
          currentPage={paginationModel.page}
          totalCount={totalCount || 0}
          pageSize={paginationModel.pageSize}
          pageSizeOptions={[50, 100, 200, 500]}
          onPaginationChange={onPaginationChange}
        />
      </SectionArea>
    </Box>
  );
});

DictionaryTab.displayName = 'DictionaryTab';

export default DictionaryTab;
