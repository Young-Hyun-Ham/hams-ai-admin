'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Box, Typography, Portal, Divider } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, CellStyle, themeQuartz } from 'ag-grid-community';
import { Add } from '@mui/icons-material';

import FilterBar from './components/FilterBar';
import { CustomNoRowsOverlay } from '../../../components/grid/CustomNoRowsOverlay';

import useAlert from '@/lib/hooks/useAlert';
import { COLORS } from '@/lib/theme';
import { ChunkProgram, FilterState } from '@/lib/types/chunkProgram';
import { chunkProgramService } from '@/lib/api/services/chunkProgramService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';
import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

export default function Page() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState<boolean>(false);
  const { showSnackbar, showConfirm, showAlert } = useAlert();
  const [rowData, setRowData] = useState<ChunkProgram[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const gridRef = useRef<AgGridReact>(null);
  const [filterState, setFilterState] = useState<FilterState>({ search: '' });
  const [pagination, setPagination] = useState({ page: 0, pageSize: 0 });
  const [appCodeOptions, setAppCodeOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [subSysCodeMap, setSubSysCodeMap] = useState<
    Record<string, { value: string; label: string }[]>
  >({});

  const REQUIRED_FIELDS = useMemo(
    () => [
      { field: 'pgmId', label: t('Program ID') },
      { field: 'pgmNm', label: t('Program Name') },
      { field: 'strmCd', label: t('Program App Code') },
      { field: 'modCd', label: t('Program Sub System Code') },
    ],
    [t],
  );

  const validateData = useCallback(() => {
    for (let i = 0; i < rowData.length; i++) {
      const row = rowData[i];
      if (row.isFlag === 'C' || row.isFlag === 'U') {
        for (const req of REQUIRED_FIELDS) {
          const value = (row as any)[req.field];
          if (!value || (typeof value === 'string' && value.trim() === '')) {
            showAlert(
              'error',
              'Missing required fields',
              `Please fill in all required fields`,
            );
            gridRef.current?.api.ensureIndexVisible(i);
            gridRef.current?.api.setFocusedCell(i, req.field);
            return false;
          }
        }
      }
    }
    return true;
  }, [rowData, showAlert, REQUIRED_FIELDS]);

  const hasUnsavedChanges = useMemo(() => {
    return rowData.some((r) => r.isFlag === 'C' || r.isFlag === 'U');
  }, [rowData]);

  const unsaveGuard = useCallback(async () => {
    if (!hasUnsavedChanges) return true;
    const confirmed = await showConfirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to discard them and continue?',
    );
    return confirmed;
  }, [hasUnsavedChanges, showConfirm]);

  // --- FETCH DATA ---
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const { items, total } = await chunkProgramService.getListChunkProgram(
        filterState,
        pagination.page,
        pagination.pageSize,
      );

      setRowData(items);
      setTotalCount(total);

      setTimeout(() => {
        gridRef.current?.api.ensureIndexVisible(0);
      }, 100);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  }, [filterState, pagination]);

  useEffect(() => {
    const initData = async () => {
      const data = await getCommonOptions('ICD00005');
      if (data) {
        setAppCodeOptions(data.codes || []);
        setSubSysCodeMap(data.sub_codes || {});
      }
    };
    initData();
    fetchData();
  }, [fetchData]);

  // --- HANDLERS ---
  const getRowId = useCallback((params: any) => {
    if (params.data.tempId) {
      return params.data.tempId;
    }
    return params.data.pgmId;
  }, []);

  const handleAddRow = useCallback(() => {
    const newRow: ChunkProgram = {
      pgmId: '',
      pgmNm: '',
      pgmTcd: '',
      strmCd: '',
      modCd: '',
      pgmDes: '',
      isFlag: 'C',
      tempId: `TEMP_${Date.now()}`,
    };
    setRowData((prev) => {
      const newData = [...prev, newRow];
      const lastIndex = newData.length - 1;
      setTimeout(() => {
        gridRef.current?.api.ensureIndexVisible(lastIndex);
        gridRef.current?.api.setFocusedCell(lastIndex, 'pgmId');
      }, 100);

      return newData;
    });
  }, []);

  const handleDeleteRow = useCallback(
    async (data: ChunkProgram) => {
      const confirmed = await showConfirm(
        'Delete Program',
        'Are you sure you want to delete this program immediately?',
      );
      if (!confirmed) return;
      if (data.isFlag === 'C') {
        setRowData((prev) => prev.filter((row) => row !== data));
        return;
      }
      try {
        setLoading(true);
        setRowData((prev) => prev.filter((row) => row.pgmId !== data.pgmId));
        await chunkProgramService.deleteChunkProgram(data.pgmId);
        fetchData();
        showSnackbar('success', 'Main key deleted successfully');
      } catch (error) {
        console.error('Delete failed', error);
      } finally {
        setLoading(false);
      }
    },
    [fetchData, showConfirm],
  );

  const handleSave = async () => {
    if (!validateData()) {
      return;
    }

    try {
      setLoading(true);
      await chunkProgramService.saveChunkProgram(rowData);
      showSnackbar('success', 'Program information saved successfully.');
      fetchData();
    } catch (error: any) {
      if (error.status === 409) {
        showAlert('error', 'Alert', error.message);
      } else {
        showAlert('error', 'Alert', 'Please contact to admin');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCellValueChanged = useCallback((params: any) => {
    const { data, colDef, api, node } = params;

    const updatedFlag = data.isFlag === 'C' ? 'C' : 'U';

    setRowData((prevRows) =>
      prevRows.map((row) => {
        const isTarget = data.tempId
          ? row.tempId === data.tempId
          : row.pgmId === data.pgmId;

        if (isTarget) {
          if (colDef.field === 'strmCd') {
            return { ...data, modCd: '', isFlag: updatedFlag };
          }
          return { ...data, isFlag: updatedFlag };
        }
        return row;
      }),
    );

    if (colDef.field === 'strmCd') {
      setTimeout(() => {
        api.refreshCells({ rowNodes: [node], columns: ['modCd'], force: true });
      }, 0);
    }
  }, []);

  const noRowsOverlayComponent = useMemo(() => CustomNoRowsOverlay, []);
  const noRowsOverlayComponentParams = useMemo(
    () => ({
      message: t('Please add program'),
    }),
    [t],
  );

  // --------------------------------------------------------------------------
  // AG GRID CONFIGURATION
  // --------------------------------------------------------------------------

  const defaultColDef = useMemo(
    () => ({
      ...defaultGridOptions.defaultColDef,
      resizable: true,
      sortable: false,
      filter: false,
    }),
    [],
  );

  const columnDefs: ColDef<ChunkProgram>[] = useMemo(
    () => [
      {
        field: 'pgmId',
        headerName: t('Program No.'),
        width: 150,
        pinned: 'left',
        sortable: false,
        required: true,
        cellEditorParams: {
          maxLength: 50,
        },
        // LOGIC CHANGE: Check isFlag === 'C'
        editable: (params: any) => params.data.isFlag === 'C',

        // LOGIC CHANGE: Style based on isFlag === 'C'
        cellStyle: (params) => {
          if (params.data?.isFlag === 'C') {
            return {
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#fff',
            } as CellStyle;
          }
          return {
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#f5f5f5',
            color: '#9e9e9e',
          } as CellStyle;
        },
      },
      {
        field: 'pgmNm',
        headerName: t('Program Name'),
        width: 200,
        editable: true,
        required: true,
        cellEditorParams: {
          maxLength: 250,
        },
      },
      {
        field: 'pgmTcd',
        headerName: t('T-Code'),
        width: 120,
        editable: true,
        cellEditorParams: {
          maxLength: 10,
        },
      },
      {
        field: 'strmCd',
        headerName: t('Program App Code'),
        editable: true,
        sortable: false,
        type: 'selectColumn',
        required: true,
        cellEditorParams: {
          options: appCodeOptions.map((opt) => ({
            label: opt.value,
            value: opt.value,
          })),
        },
      },
      {
        field: 'modCd',
        headerName: t('Program Sub System Code'),
        editable: true,
        type: 'selectColumn',
        sortable: false,
        width: 230,
        required: true,
        cellEditorParams: (params: { data: { strmCd: any } }) => {
          const currentAppCode = params.data.strmCd;
          const options = subSysCodeMap[currentAppCode] || [];
          return {
            options: options.map((opt) => ({
              label: opt.value,
              value: opt.value,
            })),
          };
        },
        valueFormatter: (params) => {
          const currentAppCode = params.data?.strmCd;
          if (!currentAppCode || !subSysCodeMap[currentAppCode])
            return params.value;

          const found = subSysCodeMap[currentAppCode].find(
            (opt) => opt.value === params.value,
          );
          return found ? found.value : params.value;
        },
      },
      {
        field: 'pgmDes',
        headerName: t('Description'),
        flex: 1,
        width: 150,
        sortable: false,
        editable: true,
        cellEditorParams: {
          maxLength: 4000,
        },
      },
      {
        headerName: t('Delete'),
        pinned: 'right',
        editable: false,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteRow },
      },
    ],
    [appCodeOptions, subSysCodeMap, handleDeleteRow],
  );

  const gridTheme = useMemo(() => {
    return themeQuartz.withParams({
      columnBorder: { style: 'solid' },
      wrapperBorder: false,
    });
  }, []);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      {/* --- 1. SEARCH SECTION --- */}
      <FilterBar
        confirmUnsaved={unsaveGuard}
        setData={(newFilterState) => {
          setFilterState(newFilterState);
          setPagination((prev) => ({ ...prev, page: 0 }));
        }}
      />

      {/* --- 2. GRID SECTION --- */}
      <Box
        display="flex"
        flexDirection="column"
        height="100%"
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        overflow="hidden"
        bgcolor="white"
      >
        {/* === HEADER SECTION === */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 1.5,
          }}
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Chunk Programs')}
            <Box component="span">({totalCount})</Box>
          </Typography>

          <Button
            variant="text"
            startIcon={<Add />}
            size="small"
            sx={{ fontWeight: 'bold' }}
            onClick={handleAddRow}
          >
            {t('ADD PROGRAM')}
          </Button>
        </Box>
        {/* === GRID SECTION === */}
        <Box
          flex={1}
          pl={1.5}
          pr={1.5}
          width="100%"
          sx={{ position: 'relative' }}
          // borderTop={1}
        >
          <Divider />
          <div style={{ height: '100%', width: '100%' }}>
            <AgGridReact
              {...defaultGridOptions}
              ref={gridRef}
              rowData={rowData}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              columnTypes={columnTypes}
              theme={gridTheme}
              getRowId={getRowId}
              onCellValueChanged={handleCellValueChanged}
              noRowsOverlayComponent={noRowsOverlayComponent}
              noRowsOverlayComponentParams={noRowsOverlayComponentParams}
              deltaSort={true}
              pagination={false}
              stopEditingWhenCellsLoseFocus={true}
            />
          </div>
        </Box>
      </Box>

      {/* FOOTER ACTIONS */}
      <Portal container={() => document.getElementById('knowledge-footer')}>
        <Box
          display={'flex'}
          justifyContent={'flex-end'}
          gap={1}
          bgcolor="white"
          px={2}
          py={1}
          borderTop={1}
          borderColor={COLORS.blueGrey[100]}
        >
          <Button
            size="small"
            variant="contained"
            disabled={!hasUnsavedChanges}
            onClick={handleSave}
          >
            {t('Save')}
          </Button>
        </Box>
      </Portal>
    </Box>
  );
}
