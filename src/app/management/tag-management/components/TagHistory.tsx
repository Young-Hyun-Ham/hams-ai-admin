'use client';

import { Box, Button, Typography, Stack } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import FileDownloadIcon from '@mui/icons-material/FileDownload';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea as Search } from '@/components/common/SearchArea';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { Option } from '@/lib/types/chunk';
import SectionArea from '@/components/common/SectionArea';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import GridPagination from '@/components/GridPagination/GridPagination';
import DateRangePicker from '@/components/common/DateRangePicker';
import useAlert from '@/lib/hooks/useAlert';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { tagService } from '@/lib/api/services/tagService';
import { TagHistoryItem } from '@/lib/types/tag';

const DEFAULT_PAGE_SIZE = 50;

const CHANGE_TYPE_LABELS: Record<string, string> = {
  C: 'Create',
  U: 'Update',
  D: 'Delete',
};

const TYPE_LABELS: Record<string, string> = {
  STD: 'Standard Tag',
  SYN: 'Synonym Tag',
};

const SOURCE_LABELS: Record<string, string> = {
  STD: 'Standard Dictionary',
  REC: 'Recommended Dictionary',
};

// --- Form Values ---

interface HistoryFormValues {
  type: string;
  chargeType: string;
  source: string;
  searchTerm: string;
  period: {
    start: Date | null;
    end: Date | null;
  };
}

const DEFAULT_PAGINATION = { page: 0, pageSize: DEFAULT_PAGE_SIZE };

const DEFAULT_FORM_VALUES: HistoryFormValues = {
  type: 'all',
  chargeType: 'all',
  source: 'all',
  searchTerm: '',
  period: {
    start: new Date(new Date().setDate(new Date().getDate() - 7)),
    end: new Date(),
  },
};

// --- Search Area ---

interface SearchProps {
  typeOptions: Option[];
  chargeTypeOptions: Option[];
  searchOptions: Option[];
  onSearch: (data: HistoryFormValues) => void;
  onReset: () => void;
}

const SearchArea = ({
  typeOptions,
  chargeTypeOptions,
  searchOptions,
  onSearch,
  onReset,
}: SearchProps) => {
  const { t } = useTranslation();
  const { register, control, handleSubmit, reset, watch } =
    useForm<HistoryFormValues>({
      defaultValues: DEFAULT_FORM_VALUES,
    });

  const handleClear = () => {
    reset(DEFAULT_FORM_VALUES);
    onReset();
  };

  return (
    <Search onSubmit={handleSubmit(onSearch)} onReset={handleClear}>
      <SelectWithLabel
        label={t('Type')}
        size="small"
        sx={{ minWidth: 150 }}
        value={watch('type')}
        options={typeOptions}
        {...register('type')}
      />
      <SelectWithLabel
        label={t('Charge Type')}
        size="small"
        sx={{ minWidth: 150 }}
        value={watch('chargeType')}
        options={chargeTypeOptions}
        {...register('chargeType')}
      />
      <SelectWithLabel
        label={t('Source')}
        size="small"
        sx={{ minWidth: 150 }}
        value={watch('source')}
        options={searchOptions}
        {...register('source')}
      />
      <InputWithLabel
        label={t('Search')}
        sx={{ minWidth: 250 }}
        size="small"
        placeholder={t('Term name or ID search')}
        {...register('searchTerm')}
      />
      <Controller
        name="period"
        control={control}
        render={({ field }) => (
          <DateRangePicker
            label={t('Period')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </Search>
  );
};

// --- Main Component ---

export default function TagHistory() {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [paginationModel, setPaginationModel] = useState(DEFAULT_PAGINATION);
  const [totalRows, setTotalRows] = useState(0);
  const [rowData, setRowData] = useState<TagHistoryItem[]>([]);
  const [currentFilters, setCurrentFilters] =
    useState<HistoryFormValues>(DEFAULT_FORM_VALUES);

  const [typeOptions, setTypeOptions] = useState<Option[]>([]);
  const [chargeTypeOptions, setChargeTypeOptions] = useState<Option[]>([]);
  const [searchOptions, setSearchOptions] = useState<Option[]>([]);

  const buildFilterParams = useCallback((form: HistoryFormValues) => {
    const params = new URLSearchParams();
    if (form.type && form.type !== 'all') params.set('type', form.type);
    if (form.chargeType && form.chargeType !== 'all')
      params.set('change_type', form.chargeType);
    if (form.source && form.source !== 'all')
      params.set('sources', form.source);
    if (form.searchTerm?.trim())
      params.set('search_term', form.searchTerm.trim());
    if (form.period.start)
      params.set('period_start', form.period.start.toISOString().split('T')[0]);
    if (form.period.end)
      params.set('period_end', form.period.end.toISOString().split('T')[0]);
    return params;
  }, []);

  const buildParams = useCallback(
    (
      form: HistoryFormValues,
      pagination: { page: number; pageSize: number },
    ) => {
      const params = buildFilterParams(form);
      params.set('skip', (pagination.page * pagination.pageSize).toString());
      params.set('limit', pagination.pageSize.toString());
      return params;
    },
    [buildFilterParams],
  );

  // --- Fetch Data ---
  const fetchData = useCallback(
    async (
      form: HistoryFormValues,
      pagination: { page: number; pageSize: number },
    ) => {
      setLoading(true);
      try {
        const res = await tagService.getTagHistory(
          buildParams(form, pagination),
        );
        setRowData(res.items ?? []);
        setTotalRows(res.total ?? 0);
      } catch {
        showSnackbar('error', t('Failed to load tag history'));
        setRowData([]);
        setTotalRows(0);
      } finally {
        setLoading(false);
      }
    },
    [buildParams, showSnackbar, t],
  );

  const handleExport = useCallback(async () => {
    setExporting(true);
    try {
      await tagService.exportTagHistoryExcel(buildFilterParams(currentFilters));
      showSnackbar('success', t('Excel file downloaded successfully'));
    } catch {
      showSnackbar('error', t('Failed to export excel'));
    } finally {
      setExporting(false);
    }
  }, [buildFilterParams, currentFilters, showSnackbar, t]);

  // --- Search & Reset ---
  const handleSearch = useCallback(
    (data: HistoryFormValues) => {
      setCurrentFilters(data);
      setPaginationModel((prev) => ({ ...prev, page: 0 }));
      fetchData(data, { page: 0, pageSize: paginationModel.pageSize });
    },
    [fetchData, paginationModel.pageSize],
  );

  const handleReset = useCallback(() => {
    setCurrentFilters(DEFAULT_FORM_VALUES);
    setPaginationModel(DEFAULT_PAGINATION);
    fetchData(DEFAULT_FORM_VALUES, DEFAULT_PAGINATION);
  }, [fetchData]);

  // --- Column Defs ---
  const columnDefs: ColDef<TagHistoryItem>[] = useMemo(
    () => [
      {
        maxWidth: 60,
        headerName: t('No.'),
        valueGetter: (params) => {
          return (
            paginationModel.page * paginationModel.pageSize +
            (params.node?.rowIndex ?? 0) +
            1
          );
        },
        pinned: 'left',
        sortable: false,
        filter: false,
        suppressMovable: true,
      },
      {
        flex: 1.3,
        field: 'dmn_tag_id',
        headerName: t('Term Id'),
        type: 'chipCell',
        cellRendererParams: { chipConfig: { column: 'dmn_tag_id' } },
      },
      {
        flex: 1.5,
        field: 'dmn_tag_nm',
        headerName: t('Term Name'),
        cellStyle: { fontWeight: 'bold' },
      },
      {
        flex: 1,
        field: 'tag_tp_cd',
        headerName: t('Type'),
        valueGetter: (params) =>
          TYPE_LABELS[params.data?.tag_tp_cd ?? ''] ?? params.data?.tag_tp_cd,
        type: 'chipCell',
        cellRendererParams: { chipConfig: { column: 'tag_tp_cd' } },
        sortable: false,
      },
      {
        flex: 1,
        field: 'act_tp_cd',
        headerName: t('Change Type'),
        valueGetter: (params) =>
          CHANGE_TYPE_LABELS[params.data?.act_tp_cd ?? ''] ??
          params.data?.act_tp_cd,
        type: 'chipCell',
        cellRendererParams: { chipConfig: { column: 'act_tp_cd' } },
        sortable: false,
      },
      {
        flex: 1.5,
        field: 'dic_tp_cd',
        headerName: t('Source'),
        valueGetter: (params) =>
          SOURCE_LABELS[params.data?.dic_tp_cd ?? ''] ?? params.data?.dic_tp_cd,
        type: 'chipCell',
        cellRendererParams: { chipConfig: { column: 'dic_tp_cd' } },
      },
      {
        flex: 1.5,
        field: 'befr_tag_nm',
        headerName: t('Before Charge'),
      },
      {
        flex: 1.5,
        field: 'aftr_tag_nm',
        headerName: t('After Charge'),
      },
      {
        flex: 0.8,
        field: 'cre_usr_id',
        headerName: t('Create User'),
      },
      {
        flex: 1.3,
        type: 'dateTimeColumn',
        field: 'cre_dt',
        headerName: t('Create Date'),
      },
    ],
    [t, paginationModel.page, paginationModel.pageSize],
  );

  // --- Pagination ---
  const onPaginationChange = useCallback(
    (page: number, pageSize: number) => {
      setPaginationModel((prev) => {
        const adjustedPage = page > 0 ? page - 1 : 0;
        if (prev.page === adjustedPage && prev.pageSize === pageSize)
          return prev;

        const newPagination = {
          page: prev.pageSize !== pageSize ? 0 : adjustedPage,
          pageSize,
        };
        fetchData(currentFilters, newPagination);
        return newPagination;
      });
    },
    [currentFilters, fetchData],
  );

  const loadConstant = useCallback(
    async (
      id: string,
      setter: React.Dispatch<React.SetStateAction<Option[]>>,
      isAll: boolean,
    ) => {
      try {
        const res = await commonCodeService.getDetailCodeList(id);
        const options = res.map((item) => ({
          label: item.intg_cd_val_des ?? '',
          value: item.intg_cd_val_cntn,
        }));
        setter(isAll ? [{ label: 'All', value: 'all' }, ...options] : options);
      } catch {
        showSnackbar('error', t('Failed to load options'));
      }
    },
    [showSnackbar, t],
  );

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([
          loadConstant('ICD00037', setTypeOptions, true),
          loadConstant('ICD00030', setChargeTypeOptions, true),
          loadConstant('ICD00038', setSearchOptions, true),
          fetchData(DEFAULT_FORM_VALUES, DEFAULT_PAGINATION),
        ]);
      } catch {
        showSnackbar('error', t('Something wrong!!!'));
      } finally {
        setLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />
      <SearchArea
        typeOptions={typeOptions}
        chargeTypeOptions={chargeTypeOptions}
        searchOptions={searchOptions}
        onSearch={handleSearch}
        onReset={handleReset}
      />
      <SectionArea>
        <Box display="flex" flexDirection="row" justifyContent="space-between">
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('History')}
            <Box component="span">({totalRows})</Box>
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<FileDownloadIcon />}
              variant="text"
              onClick={handleExport}
              disabled={exporting}
              sx={{
                borderColor: '#e2e8f0',
                color: '#334155',
                textTransform: 'none',
                fontWeight: '500',
                borderRadius: '8px',
                px: 2,
                '&:hover': {
                  borderColor: '#cbd5e1',
                  backgroundColor: '#f8fafc',
                },
              }}
            >
              {exporting ? t('Exporting...') : t('Export Excel')}
            </Button>
          </Stack>
        </Box>

        <Box className="ag-theme-alpine" sx={{ height: '85%', width: '100%' }}>
          <AgGridReact
            {...defaultGridOptions}
            pagination={false}
            rowData={rowData}
            columnDefs={columnDefs}
            getRowId={(params) => params.data.dmn_tag_hst_id}
            context={{ highlightReadOnly: false }}
          />
        </Box>
        <Box sx={{ borderTop: '1px solid #e0e0e0' }}>
          <GridPagination
            currentPage={paginationModel.page + 1}
            totalCount={totalRows}
            pageSize={paginationModel.pageSize}
            pageSizeOptions={[DEFAULT_PAGE_SIZE, 100, 200, 500]}
            onPaginationChange={onPaginationChange}
          />
        </Box>
      </SectionArea>
    </Box>
  );
}
