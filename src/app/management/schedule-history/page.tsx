'use client';
import { AgGridReact } from 'ag-grid-react';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { useCallback, useEffect, useState } from 'react';
import { Box, IconButton } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import type { ColDef } from 'ag-grid-community';

import SectionArea from '@/components/common/SectionArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import useAlert from '@/lib/hooks/useAlert';
import DateRangePicker from '@/components/common/DateRangePicker';
import { columnTypes, defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import SelectWithLabel from '@/components/common/Select';
import { ScheduleHistoryData, SearchbBox, Option } from '@/lib/types/schedule';
import { scheduleService } from '@/lib/api/services/scheduleHistoryService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { GridPagination } from '@/components/GridPagination/GridPagination';

export default function ScheduleHistoryPage() {
  const { t } = useTranslation(); // i18n
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [dataListRes, setDataListRes] = useState<ScheduleHistoryData[]>([]);
  const { showSnackbar } = useAlert();
  const [executionTypeOptions, setExecutionTypeOptions] = useState<Option[]>(
    [],
  );
  const [executionStatusOptions, setExecutionStatusOptions] = useState<
    Option[]
  >([]);
  const [page] = useState(1);
  const [pageSize] = useState(50);
  const [pagination, setPagination] = useState({
    page: page,
    pageSize: pageSize,
  });

  // Date range picker init
  // event search form
  const { register, control, reset, handleSubmit, watch } = useForm<SearchbBox>(
    {
      defaultValues: {
        name: '',
        status: 'all',
        type: 'all',
        dateRange: {
          start: new Date(new Date().setDate(new Date().getDate() - 3)), // before 3 days
          end: new Date(), // today
        },
      },
    },
  );

  // handle clear event
  const defaultValues: SearchbBox = {
    name: '',
    status: 'all',
    type: 'all',
    dateRange: {
      start: new Date(new Date().setDate(new Date().getDate() - 3)), // before 3 days
      end: new Date(), // today
    },
  };
  const currentValues: SearchbBox = {
    name: watch('name'),
    status: watch('status'),
    type: watch('type'),
    dateRange: watch('dateRange'),
  };
  const handleClear = () => {
    reset(defaultValues);
    onSubmit(defaultValues);
  };

  const loadConstant = useCallback(
    async (id: string, setter: React.Dispatch<any>, isAll: boolean) => {
      try {
        let transformed;
        const res = await commonCodeService.getDetailCodeList(id);

        transformed = res.map((item) => ({
          label: item.intg_cd_val_des,
          value: item.intg_cd_val_cntn,
        }));

        if (isAll) {
          transformed = [{ label: 'All', value: 'all' }, ...transformed];
        }
        setter(transformed);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [],
  );

  // on submit search area
  const onSubmit = (data: SearchbBox) => {
    setPagination({ page, pageSize });
    loadAll([fetchData(data, { page, pageSize })]);
  };

  const loadAll = useCallback(
    async (tasks: any) => {
      setLoading(true);
      try {
        await Promise.all(tasks);
      } catch (err) {
        showSnackbar('error', t('Something wrong!!!'));
        setLoading(false);
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar],
  );

  const fetchData = useCallback(async (data: SearchbBox, paging: any) => {
    try {
      const resTotal = await scheduleService.getTotalListSchedule(data);
      setTotal(resTotal);
      const res = await scheduleService.getListSchedule(data, paging);
      setDataListRes(res);
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  const handleRestart = useCallback(async (name: string) => {
    try {
      const res = await scheduleService.restartSchedule(name);
      if (res) {
        showSnackbar('success', res.message);
        handleClear();
      }
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  const handlePaginationChange = useCallback(
    (page: number, pageSize: number) => {
      setPagination({ page, pageSize });
      fetchData(currentValues, { page, pageSize });
    },
    [],
  );

  useEffect(() => {
    loadAll([
      loadConstant('ICD00009', setExecutionTypeOptions, true),
      loadConstant('ICD00033', setExecutionStatusOptions, true),
      fetchData(defaultValues, { page, pageSize }),
    ]);
  }, [loadAll, loadConstant]);

  const columnDefs: ColDef[] = [
    {
      headerName: t('Schedule Name'),
      field: 'scheduleName',
      flex: 2,
    },
    {
      headerName: t('Execution Type'),
      field: 'executionType',
    },
    {
      headerName: t('Execution Status'),
      field: 'executionStatus',
    },
    {
      headerName: t('Result Message'),
      field: 'resultMessage',
    },
    {
      headerName: t('Execution Date'),
      field: 'executionDate',
    },
    {
      headerName: t('Arguments'),
      field: 'arguments',
    },
    {
      headerName: t('Keyword Arguments'),
      field: 'keywordArguments',
    },
    {
      headerName: t('Next Execution Date'),
      field: 'nextExecutionDate',
    },
    {
      headerName: t('Restart'),
      field: 'restart',
      width: 100,
      cellRenderer: (params: any) => RestartCellRenderer(params),
      cellStyle: {
        textAlign: 'center',
        cursor: 'pointer',
      },
      onCellClicked: (params) => {
        if (params.data.executionStatus === 'Fail') {
          loadAll([handleRestart(params.data.scheduleName)]);
        }
      },
    },
  ];

  const RestartCellRenderer = (params: any) => {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          justifyContent: 'center',
        }}
      >
        <IconButton
          aria-label="edit"
          // onClick={handleIconClick}
          size="small"
          disabled={params.data.executionStatus !== 'Fail'}
          color={params.data.executionStatus === 'Fail' ? 'primary' : 'default'}
        >
          <RestartAltIcon fontSize="small" />
        </IconButton>
      </Box>
    );
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {/* Loading Spinner */}
      <AppLoadingOverlay loading={loading} />

      {/* Search */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Schedule Name')}
          sx={{ minWidth: 145 }}
          size="small"
          maxLengthInput={20}
          value={watch('name')}
          placeholder={t('Please enter Schedule Name')}
          {...register('name')}
        />

        <SelectWithLabel
          label={t('Execution Type')}
          size="small"
          sx={{ minWidth: 160 }}
          value={watch('type')}
          options={executionTypeOptions}
          {...register('type')}
        />

        <SelectWithLabel
          label={t('Execution Status')}
          size="small"
          sx={{ minWidth: 160 }}
          value={watch('status')}
          options={executionStatusOptions}
          {...register('status')}
        />

        <Controller
          name="dateRange"
          control={control}
          render={({ field }) => (
            <DateRangePicker
              label={t('Duration')}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </SearchArea>
      <SectionArea>
        <Box className="ag-theme-alpine" component={'div'} sx={{ flex: 1 }}>
          <AgGridReact
            rowData={dataListRes}
            {...defaultGridOptions}
            columnTypes={columnTypes}
            columnDefs={columnDefs}
            suppressRowHoverHighlight
            context={{ highlightReadOnly: false }}
          />
        </Box>
        <GridPagination
          currentPage={pagination.page}
          totalCount={total}
          pageSize={pagination.pageSize}
          pageSizeOptions={[50, 100, 200, 500]}
          onPaginationChange={handlePaginationChange}
        />
      </SectionArea>
    </Box>
  );
}
