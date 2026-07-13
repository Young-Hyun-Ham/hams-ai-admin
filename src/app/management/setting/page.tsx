'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Box, Button, Typography, Chip } from '@mui/material';
import { useForm } from 'react-hook-form';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ICellRendererParams,
  CellValueChangedEvent,
  GetRowIdParams,
} from 'ag-grid-community';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import { useTranslation } from 'react-i18next';

import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import { SearchArea } from '@/components/common/SearchArea';
import SectionArea from '@/components/common/SectionArea';
import { GridPagination } from '@/components/GridPagination/GridPagination';
import {
  settingService,
  SystemConfig,
} from '@/lib/api/services/settingService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import useAlert from '@/lib/hooks/useAlert';
import FooterArea from '@/components/common/FooterArea';

interface SearchParams {
  sys_cfg_key: string;
  sys_cfg_ctgy_cd: string;
}

export default function SettingManagementPage() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm } = useAlert();

  const gridRef = useRef<AgGridReact<SystemConfig>>(null);

  const [loading, setLoading] = useState(false);
  const [rowData, setRowData] = useState<SystemConfig[]>([]);
  const [editedRows, setEditedRows] = useState<Map<string, SystemConfig>>(
    new Map(),
  );
  const [newRows, setNewRows] = useState<SystemConfig[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });

  const categoryOptions = [
    { value: 'all', label: 'All' },
    { value: 'APPLICATION', label: 'APP' },
    { value: 'CACHING', label: 'CACHE' },
    { value: 'API', label: 'API' },
    { value: 'LANGFLOW', label: 'LANGFLOW' },
    { value: 'FLOWISE', label: 'FLOWISE' },
    { value: 'STORAGE', label: 'STOR' },
    { value: 'REDIS', label: 'REDIS' },
  ];

  const { register, handleSubmit, setValue, watch } = useForm<SearchParams>({
    defaultValues: {
      sys_cfg_key: '',
      sys_cfg_ctgy_cd: 'all',
    },
  });

  const handleClear = () => {
    setValue('sys_cfg_key', '');
    setValue('sys_cfg_ctgy_cd', 'all');
  };

  const onSubmit = async (data: SearchParams) => {
    setLoading(true);
    try {
      await fetchData(data);
    } catch {
      showSnackbar('error', t('An error occurred while searching.'));
    } finally {
      setLoading(false);
    }
  };

  const fetchData = useCallback(async (params: SearchParams) => {
    try {
      const trimmedKey = params.sys_cfg_key?.trim() || '';
      const category =
        params.sys_cfg_ctgy_cd !== 'all' ? params.sys_cfg_ctgy_cd : undefined;
      let allConfigs: SystemConfig[] = [];

      if (trimmedKey || category) {
        // If there are search conditions, call GET /system-configs
        const response = await settingService.getAllConfigs(
          category ? { category } : undefined,
        );

        allConfigs = Array.isArray(response)
          ? response.map((c) => ({ ...c, id: c.sys_cfg_key }))
          : [];
      } else {
        // If no search conditions, call GET /system-configs/by-category
        const groups = await settingService.getConfigsByctgy();

        if (Array.isArray(groups)) {
          groups.forEach((group) => {
            if (group && Array.isArray(group.configs)) {
              group.configs.forEach((config: SystemConfig) => {
                allConfigs.push({ ...config, id: config.sys_cfg_key });
              });
            }
          });
        }
      }

      // Client-side filtering: cfg_key
      if (trimmedKey) {
        allConfigs = allConfigs.filter((c) =>
          c.sys_cfg_key.toLowerCase().includes(trimmedKey.toLowerCase()),
        );
      }

      setRowData(allConfigs);
    } catch (error) {
      console.error('ERROR:', error);
      throw error;
    }
  }, []);

  useEffect(() => {
    const initialLoad = async () => {
      setLoading(true);
      try {
        await fetchData({
          sys_cfg_key: '',
          sys_cfg_ctgy_cd: 'all',
        });
      } catch (error) {
        console.error('Initial load error:', error);
      } finally {
        setLoading(false);
      }
    };

    initialLoad();
  }, [fetchData]);

  const handleAddRow = () => {
    const newRow: SystemConfig = {
      id: `new_${Date.now()}`,
      sys_cfg_key: '',
      sys_cfg_val: '',
      sys_cfg_ctgy_cd: 'APPLICATION',
      sys_cfg_des: '',
    };
    setNewRows([...newRows, newRow]);
    setRowData([newRow, ...rowData]);
  };

  const handleCellValueChanged = useCallback(
    (event: CellValueChangedEvent<SystemConfig>) => {
      const row = event.data;
      const isNew = row.id?.startsWith('new_');
      if (isNew) {
        // 새 행 업데이트
        setNewRows((prev) => prev.map((r) => (r.id === row.id ? row : r)));
      } else {
        // 기존 행 수정
        setEditedRows((prev) => new Map(prev.set(row.sys_cfg_key, row)));
      }
    },
    [],
  );

  const handleSaveAction = async () => {
    try {
      setLoading(true);
      let successCount = 0;
      let errorCount = 0;

      // 1. 새로운 행 저장
      for (const newRow of newRows) {
        if (!newRow.sys_cfg_key?.trim()) {
          showSnackbar('error', t('Config Key is required for new rows.'));
          errorCount++;
          continue;
        }
        try {
          await settingService.createConfig({
            sys_cfg_key: newRow.sys_cfg_key,
            sys_cfg_val: newRow.sys_cfg_val,
            sys_cfg_ctgy_cd: newRow.sys_cfg_ctgy_cd,
            sys_cfg_des: newRow.sys_cfg_des,
          });
          successCount++;
        } catch (error) {
          console.error(`Error creating config ${newRow.sys_cfg_key}:`, error);
          errorCount++;
        }
      }

      // 2. 수정된 행 저장
      for (const [cfg_key, editedRow] of editedRows.entries()) {
        try {
          await settingService.updateConfig(cfg_key, {
            sys_cfg_val: editedRow.sys_cfg_val,
            sys_cfg_ctgy_cd: editedRow.sys_cfg_ctgy_cd,
            sys_cfg_des: editedRow.sys_cfg_des,
          });
          successCount++;
        } catch (error) {
          console.error(`Error updating config ${cfg_key}:`, error);
          errorCount++;
        }
      }

      // 상태 초기화
      setNewRows([]);
      setEditedRows(new Map());
      // 데이터 다시 로드
      await fetchData({
        sys_cfg_key: watch('sys_cfg_key'),
        sys_cfg_ctgy_cd: watch('sys_cfg_ctgy_cd'),
      });

      if (errorCount === 0) {
        showSnackbar(
          'success',
          t('Successfully saved {{count}} configuration(s).', {
            count: successCount,
          }),
        );
      } else {
        showSnackbar(
          'warning',
          t('Saved {{success}}, but {{error}} failed.', {
            success: successCount,
            error: errorCount,
          }),
        );
      }
    } catch (error) {
      console.error('Error saving configs:', error);
      showSnackbar('error', t('An error occurred while saving settings.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfigs = async () => {
    if (selectedKeys.length === 0) {
      showSnackbar(
        'warning',
        t('Please select at least one configuration to delete.'),
      );
      return;
    }

    const confirmed = await showConfirm(
      t('Delete Configurations'),
      t('Are you sure you want to delete {{count}} configuration(s)?', {
        count: selectedKeys.length,
      }),
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      let successCount = 0;
      let errorCount = 0;

      for (const rowId of selectedKeys) {
        // 새로 추가된 행인 경우
        if (rowId.startsWith('new_')) {
          setNewRows((prev) => prev.filter((row) => row.id !== rowId));
          setRowData((prev) => prev.filter((row) => row.id !== rowId));
          successCount++;
          continue;
        }
        // 기존 데이터인 경우 API 호출
        try {
          await settingService.deleteConfig(rowId);
          successCount++;
        } catch (error) {
          console.error(`Error deleting config ${rowId}:`, error);
          errorCount++;
        }
      }

      // 데이터 다시 로드
      await fetchData({
        sys_cfg_key: watch('sys_cfg_key'),
        sys_cfg_ctgy_cd: watch('sys_cfg_ctgy_cd'),
      });
      // 선택 초기화
      setSelectedKeys([]);

      if (errorCount === 0) {
        showSnackbar(
          'success',
          t('Successfully deleted {{count}} configuration(s).', {
            count: successCount,
          }),
        );
      } else {
        showSnackbar(
          'warning',
          t('Deleted {{success}}, but {{error}} failed.', {
            success: successCount,
            error: errorCount,
          }),
        );
      }
    } catch (error) {
      console.error('Error deleting configs:', error);
      showSnackbar(
        'error',
        t('An error occurred while deleting configurations.'),
      );
    } finally {
      setLoading(false);
    }
  };

  // Column definitions for MUI DataGrid
  const totalCount = rowData.length;

  const paginatedRows = useMemo(() => {
    const start = (pagination.page - 1) * pagination.pageSize;
    return rowData.slice(start, start + pagination.pageSize);
  }, [rowData, pagination.page, pagination.pageSize]);

  const handlePaginationChange = useCallback(
    (page: number, pageSize: number) => {
      setPagination({ page, pageSize });
    },
    [],
  );

  const getRowId = useCallback((params: GetRowIdParams<SystemConfig>) => {
    return params.data.id ?? params.data.sys_cfg_key;
  }, []);

  const CategoryCellRenderer = useCallback(
    (params: ICellRendererParams<SystemConfig>) => {
      const val = params.value || 'N/A';
      let bgcolor = '#E3F2FD';
      let color = '#1565C0';
      if (val === 'API') {
        bgcolor = '#E8F5E9';
        color = '#2E7D32';
      } else if (val === 'FLOWISE') {
        bgcolor = '#F3E5F5';
        color = '#6A1B9A';
      } else if (val === 'STORAGE') {
        bgcolor = '#FFF3E0';
        color = '#EF6C00';
      } else if (val === 'APPLICATION') {
        bgcolor = '#E0F2F1';
        color = '#00695C';
      }
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            px: 0.5,
          }}
        >
          <Chip
            label={val}
            size="small"
            sx={{
              fontWeight: 600,
              minWidth: '80px',
              bgcolor,
              color,
              borderRadius: '12px',
              height: '22px',
              fontSize: '0.72rem',
              border: 'none',
            }}
          />
        </Box>
      );
    },
    [],
  );

  const columnDefs = useMemo<ColDef<SystemConfig>[]>(
    () => [
      {
        field: 'sys_cfg_ctgy_cd',
        headerName: t('Category'),
        width: 160,
        editable: true,
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: {
          values: [
            'APPLICATION',
            'CACHING',
            'API',
            'LANGFLOW',
            'FLOWISE',
            'STORAGE',
            'REDIS',
          ],
        },
        cellRenderer: CategoryCellRenderer,
      },
      {
        field: 'sys_cfg_key',
        headerName: t('Config Key'),
        width: 260,
        editable: true,
        cellStyle: (params) => ({
          fontWeight: params.data?.id?.startsWith('new_') ? 'bold' : 'normal',
          color: params.data?.id?.startsWith('new_') ? '#1976d2' : 'inherit',
        }),
      },
      {
        field: 'sys_cfg_val',
        headerName: t('Config Value'),
        width: 300,
        editable: true,
      },
      {
        field: 'sys_cfg_des',
        headerName: t('Description'),
        flex: 1,
        minWidth: 200,
        editable: true,
      },
    ],
    [t, CategoryCellRenderer],
  );

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />

      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Config Key')}
          sx={{ minWidth: 280 }}
          size="small"
          placeholder={t('Enter config key')}
          {...register('sys_cfg_key')}
        />
        <SelectWithLabel
          label={t('Category')}
          size="small"
          sx={{ minWidth: 180 }}
          value={watch('sys_cfg_ctgy_cd')}
          options={categoryOptions}
          {...register('sys_cfg_ctgy_cd')}
        />
      </SearchArea>

      <SectionArea sx={{ height: '100%' }} minHeight={0}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Config List')}
            <Box component="span">
              {' '}
              ({totalCount} {t('items')})
            </Box>
            {(newRows.length > 0 || editedRows.size > 0) && (
              <Chip
                label={`${newRows.length + editedRows.size} ${t('unsaved')}`}
                size="small"
                color="warning"
                sx={{ ml: 1, '& .MuiChip-label': { color: '#ffffff' } }}
              />
            )}
          </Typography>
          <Box display="flex" gap={1}>
            <Button size="small" variant="outlined" onClick={handleAddRow}>
              + {t('Add Config')}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDeleteConfigs}
              disabled={selectedKeys.length === 0}
            >
              {t('Delete')}
            </Button>
          </Box>
        </Box>

        <Box className="ag-theme-alpine" sx={{ flex: 1, width: '100%' }}>
          <AgGridReact<SystemConfig>
            ref={gridRef}
            rowData={paginatedRows}
            columnDefs={columnDefs}
            getRowId={getRowId}
            {...defaultGridOptions}
            pagination={false}
            rowSelection={{
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
            }}
            onSelectionChanged={(event) => {
              const selected = event.api.getSelectedRows();
              setSelectedKeys(selected.map((r) => r.id ?? r.sys_cfg_key));
            }}
            onCellValueChanged={handleCellValueChanged}
            animateRows={true}
          />
        </Box>

        <Box sx={{ borderTop: '1px solid #e0e0e0' }}>
          <GridPagination
            currentPage={pagination.page}
            totalCount={totalCount}
            pageSize={pagination.pageSize}
            pageSizeOptions={[50, 100, 200, 500]}
            onPaginationChange={handlePaginationChange}
          />
        </Box>
      </SectionArea>
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={newRows.length === 0 && editedRows.size === 0}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
