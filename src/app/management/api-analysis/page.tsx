'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, IconButton, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import ResponseDetailDialog from './components/ResponseDetailDialog';
import { FIELDS_TO_NORMALIZE, normalizeValue } from './utils/rowNormalizer';

import SectionArea from '@/components/common/SectionArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import {
  ApiAnalysis,
  ApiAnalysisReq,
  SearchQueryItem,
} from '@/lib/types/apiAgent';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';
import { GridPagination } from '@/components/GridPagination/GridPagination';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import { chunkService } from '@/lib/api/services/chunkService';
import { Option } from '@/lib/types/commonCode';
import { apiAnalysisService } from '@/lib/api/services/apiAnalysisService';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

const ApiAnalysisPage = () => {
  const [rowData, setRowData] = useState<ApiAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });
  const [isChange, setIsChange] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState(0);
  const [statusOptions, setStatusOptions] = useState<Option[]>([]);
  const originalDataMapRef = useRef<Map<string | number, ApiAnalysis>>(
    new Map(),
  );
  const dirtyRowsRef = useRef<Map<string | number, Set<string>>>(new Map());
  const gridRef = useRef<any>(null);
  const [selectedRow, setSelectedRow] = useState<ApiAnalysis | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const handleOpenDetail = (row: ApiAnalysis) => {
    setSelectedRow(row);
    setDetailOpen(true);
  };
  const handleCloseDetail = () => setDetailOpen(false);
  const defaultValues: SearchQueryItem = {
    status: 'all',
    module: 'all',
    stream: 'all',
    search_param: '',
    page: 1,
    page_size: 50,
  };
  const { register, handleSubmit, getValues, setValue, watch, reset } =
    useForm<SearchQueryItem>({
      defaultValues: defaultValues,
    });
  const onSubmit = async (formData: SearchQueryItem) => {
    setPagination((prev) => ({ ...prev, page: 1 }));
    await fetchData(formData, { page: 1, pageSize: pagination.pageSize });
  };

  const fetchData = useCallback(
    async (searchParams: SearchQueryItem, paging: any) => {
      setLoading(true);

      try {
        const finalParams = {
          ...searchParams,
          page: paging.page,
          page_size: paging.pageSize,
        };
        const res = await apiAnalysisService.getAnalysisLogs(finalParams);
        setTotalCount(res.total);
        // 🔹 Business Rules
        const processed = res.items.map((item) => {
          item.row_status = 'S';
          return item;
        });

        setRowData(processed);
        originalDataMapRef.current = new Map(
          processed.map((r) => [r.anal_log_id, { ...r }]),
        );
        dirtyRowsRef.current.clear();
        setIsChange(false);
      } catch {
        showSnackbar('error', t('Something wrong!!!'));
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar, t],
  );

  const handleClear = useCallback(async () => {
    const defaultParam: SearchQueryItem = {
      status: 'all',
      module: 'all',
      stream: 'all',
      search_param: '',
      page: 1,
      page_size: 50,
    };
    setPagination({
      page: defaultParam.page,
      pageSize: defaultParam.page_size,
    });
    reset(defaultParam);
    await fetchData(defaultParam, {
      page: defaultParam.page,
      pageSize: defaultParam.page_size,
    });
  }, [fetchData, reset]);

  const loadConstant = useCallback(
    async (id: string, setter: React.Dispatch<any>) => {
      try {
        const res = await chunkService.getConstant(id);

        const transformed = res.map((item) => ({
          label: item.intg_cd_val_des,
          value: item.intg_cd_val_cntn,
        }));
        setter(transformed);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [],
  );

  const loadAll = useCallback(
    async (tasks: any) => {
      setLoading(true);
      try {
        await Promise.all(tasks);
      } catch (err) {
        showSnackbar('error', t('Something wrong!!!'));
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar, t],
  );

  useEffect(() => {
    const defaultParam: SearchQueryItem = {
      status: 'all',
      module: 'all',
      stream: 'all',
      search_param: '',
      page: 1,
      page_size: 50,
    };
    loadAll([
      fetchData(defaultParam, { page: 1, pageSize: 50 }),
      loadConstant('ICD00039', setStatusOptions),
    ]);
  }, [fetchData, loadAll, loadConstant]);

  const handleCellValueChanged = useCallback(
    (params: any) => {
      const { data, column, node } = params;
      const field = column.getColId() as keyof ApiAnalysis;
      if (field === 'row_status' || !data) return;

      const needsNormalize = FIELDS_TO_NORMALIZE.has(field);
      const rawValue = data[field];
      const normalizedValue = needsNormalize
        ? normalizeValue(rawValue)
        : rawValue;

      if (needsNormalize && rawValue !== normalizedValue) {
        node.setDataValue(field, normalizedValue);
        return;
      }

      const rowId = data.anal_log_id;
      const originalRow = originalDataMapRef.current.get(rowId);
      if (!originalRow) return;

      const originalValue = needsNormalize
        ? normalizeValue(originalRow[field])
        : originalRow[field];

      const dirtyFields = dirtyRowsRef.current.get(rowId);
      if (originalValue === normalizedValue) {
        if (dirtyFields) {
          dirtyFields.delete(field);
          if (dirtyFields.size === 0) {
            dirtyRowsRef.current.delete(rowId);
          }
        }
      } else {
        if (dirtyFields) {
          dirtyFields.add(field);
        } else {
          dirtyRowsRef.current.set(rowId, new Set([field]));
        }
      }

      const newStatus = dirtyRowsRef.current.has(rowId) ? 'U' : 'S';
      if (data.row_status !== newStatus) {
        node.setDataValue('row_status', newStatus);
      }

      setIsChange(dirtyRowsRef.current.size > 0);
    },
    [setIsChange],
  );

  const handlePaginationChange = useCallback(
    async (page: number, pageSize: number) => {
      setPagination({ page, pageSize });
      await fetchData(getValues(), { page, pageSize });
    },
    [fetchData, getValues],
  );

  const onSaveClick = useCallback(async () => {
    try {
      setLoading(true);
      const updatedRows: ApiAnalysisReq[] = [];
      gridRef.current?.api?.forEachNode((node: any) => {
        const item = node.data;
        if (item.row_status === 'U') {
          updatedRows.push({
            anal_log_id: item.anal_log_id,
            anal_sts_cd: item.anal_sts_cd,
            anal_sts_nm:
              statusOptions.find((s) => s.value == item.anal_sts_cd)?.label ||
              '',
            cor_rmk: item.cor_rmk,
          });
        }
      });
      if (updatedRows.length > 0) {
        await apiAnalysisService.updateAnalysisLogs(updatedRows);
        await fetchData(getValues(), pagination);
        showSnackbar('success', t('Save Successfully'));
      }
    } catch (e) {
      showSnackbar('error', t('Save Failed'));
    } finally {
      setLoading(false);
    }
  }, [getValues, fetchData, pagination, showSnackbar, statusOptions, t]);

  const gridDefaultColDef = useMemo<ColDef<ApiAnalysis>>(
    () => ({
      ...(defaultGridOptions.defaultColDef as ColDef<ApiAnalysis>),
      wrapText: true,
      autoHeight: true,
    }),
    [],
  );

  const columnDefs = useMemo<ColDef<ApiAnalysis>[]>(
    () => [
      {
        headerName: t('Status'),
        field: 'anal_sts_cd',
        editable: true,
        sortable: true,
        singleClickEdit: true,
        type: 'selectColumn',
        cellEditorParams: () => {
          return {
            options: statusOptions,
          };
        },
        cellRendererParams: () => {
          return {
            options: statusOptions,
          };
        },
      },
      {
        headerName: t('Query with unsatisfactory response'),
        field: 'req_qry_cntn',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        flex: 1,
        minWidth: 250,
      },
      { headerName: t('Requester'), field: 'cre_usr_id', width: 120 },
      {
        headerName: t('Dissatisfaction Item'),
        field: 'issu_tp_nm',
        width: 180,
      },
      {
        headerName: t('Response'),
        field: 'ans_cntn',
        flex: 1,
        minWidth: 200,
        cellRenderer: (params: any) => (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="body2" noWrap width="80%">
              {params.value}
            </Typography>
            <IconButton
              onClick={() => handleOpenDetail(params.data)}
              size="small"
            >
              <VisibilityIcon />
            </IconButton>
          </Box>
        ),
      },
      {
        headerName: t('Request content requiring confirmation action'),
        field: 'chk_req_cntn',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        flex: 1,
        minWidth: 200,
      },
      { headerName: t('Stream'), field: 'strm_nm', width: 200 },
      {
        headerName: t('Module'),
        field: 'mod_nm',
        width: 200,
      },
      { headerName: t('AA(PIC)'), field: 'pic_nm', width: 120 },
      {
        headerName: t('Called API Endpoint'),
        field: 'api_url',
        wrapHeaderText: true,
        autoHeaderHeight: true,
        minWidth: 300,
        valueGetter: (params) =>
          params?.data?.issu_tp_cd === 'API' ? 'N/A' : params?.data?.api_url,
      },
      {
        headerName: t('Main Inquiry related API'),
        field: 'main_quest_cntn',
        minWidth: 200,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        valueGetter: (params) =>
          params?.data?.issu_tp_cd === 'API'
            ? 'N/A'
            : params?.data?.main_quest_cntn,
      },
      {
        headerName: t('Action Taken/Correction Details'),
        wrapHeaderText: true,
        autoHeaderHeight: true,
        field: 'cor_rmk',
        minWidth: 150,
        cellEditorParams: {
          maxLength: 4000,
        },
        editable: (params) => {
          if (!params.data) return false;
          return (
            ['API'].includes(params.data.issu_tp_cd ?? '') ||
            'A' === params.data.anal_sts_cd
          );
        },
        valueFormatter: (params) => {
          const value = params?.data?.cor_rmk;
          return value == null || String(value).trim() === '' ? 'N/A' : value;
        },
      },
      {
        headerName: t('Create Date'),
        field: 'lcl_cre_dt',
        sortable: true,
        width: 180,
      },
      { headerName: t('Update Date'), field: 'lcl_upd_dt', width: 180 },
    ],
    [statusOptions, t],
  );

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {/* Loading Spinner */}
      <AppLoadingOverlay loading={loading} />
      {/* 🔹 Filter Area */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <MultiSelectWithLabel
          label={t('Status')}
          size="small"
          options={statusOptions}
          value={watch('status') ?? ''}
          sx={{ minWidth: 160 }}
          {...register('status')}
        />
        <CodeSubcodeGroup
          targetCode={'ICD00005'}
          register={register}
          watch={watch}
          setValue={setValue}
          codeProps={{
            isMulti: true,
            sx: { width: 160 },
            isDefaultEmpty: true,
          }}
          subcodeProps={{
            isMulti: true,
            sx: { width: 215 },
            isDefaultEmpty: true,
          }}
        />
        <InputWithLabel
          label={t('Search')}
          size="small"
          placeholder=""
          {...register('search_param')}
        />
      </SearchArea>

      <SectionArea sx={{ height: '100%' }} minHeight={0}>
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('API Analysis – Query History')}
          <Box component="span">({totalCount || 0})</Box>
        </Typography>
        {/* <Box> */}
        <AgGridReact<ApiAnalysis>
          {...defaultGridOptions}
          context={{ highlightReadOnly: false }}
          rowHeight={undefined}
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          animateRows={true}
          defaultColDef={gridDefaultColDef}
          stopEditingWhenCellsLoseFocus={true}
          onCellValueChanged={handleCellValueChanged}
          getRowId={(params) => params.data.anal_log_id}
        />
        <GridPagination
          currentPage={pagination.page}
          totalCount={totalCount}
          pageSize={pagination.pageSize || 50}
          pageSizeOptions={[50, 100, 200, 500]}
          onPaginationChange={handlePaginationChange}
        />
        {/* </Box> */}
      </SectionArea>
      <FooterArea>
        <Button
          variant="contained"
          color="primary"
          onClick={() => onSaveClick()}
          disabled={!isChange}
        >
          {t('Save')}
        </Button>
      </FooterArea>
      <ResponseDetailDialog
        open={detailOpen}
        onClose={handleCloseDetail}
        data={selectedRow}
      />
    </Box>
  );
};

export default ApiAnalysisPage;
