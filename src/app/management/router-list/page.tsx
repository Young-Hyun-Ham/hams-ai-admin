'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { RouterRow, SearchRouterRow } from '@/lib/types/apiAgent';
import useAlert from '@/lib/hooks/useAlert';
import FooterArea from '@/components/common/FooterArea';
import GridPagination from '@/components/GridPagination/GridPagination';
import { nxApiRouterService } from '@/lib/api/services/nxApiRouterService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';
import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';
import { useRouterStore } from '@/app/management/api-main/utils/routerStore';

const RouterViewListPage = () => {
  const [rowData, setRowData] = useState<RouterRow[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [moduleOptions, setModuleOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const { t } = useTranslation();
  const router = useRouter();
  const { showSnackbar } = useAlert();
  const { setApiMainParams, saveRouter } = useApiMainStore();
  const { routerSearchParams, setRouterSearchParams } = useRouterStore();
  const [paginationModel, setPaginationModel] = useState({
    page: 1,
    pageSize: 50,
  });
  const prevPaginationRef = useRef(paginationModel);
  const fetchModules = async () => {
    try {
      const res = await getCommonOptions('ICD00005');
      if (res && Array.isArray(res.codes)) {
        setModuleOptions([{ value: 'all', label: t('All') }, ...res.codes]);
      }
    } catch (error) {
      console.error('Failed to fetch module');
    }
  };

  const fetchRouters = async (searchParams: SearchRouterRow) => {
    setLoading(true);
    try {
      const payload = {
        ...searchParams,
        page: paginationModel.page,
        pageSize: paginationModel.pageSize,
      };
      const res = await nxApiRouterService.getNxApiRouters(payload);
      setRowData(res.items);
      setTotalCount(res.total);
    } catch (error) {
      showSnackbar('error', t('Failed to load Router list.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModules();

    if (routerSearchParams) {
      fetchRouters(routerSearchParams);
      setValue(
        'routerId',
        routerSearchParams.routerId ? routerSearchParams.routerId : '',
      );
      setValue(
        'routerName',
        routerSearchParams.routerName ? routerSearchParams.routerName : '',
      );
      setValue(
        'module',
        routerSearchParams.module ? routerSearchParams.module : 'all',
      );

      setRouterSearchParams(null);
    } else {
      fetchRouters(currentValues);
    }
  }, []);

  useEffect(() => {
    if (prevPaginationRef.current === paginationModel) {
      return;
    }
    if (!routerSearchParams) {
      prevPaginationRef.current = paginationModel;
      fetchRouters(currentValues);
    }
  }, [paginationModel]);

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      routerId: '',
      routerName: '',
      module: 'all',
    },
  });

  const currentValues: SearchRouterRow = {
    routerId: watch('routerId'),
    routerName: watch('routerName'),
    module: watch('module'),
  };
  const onSubmit = () => {
    fetchRouters(currentValues);
  };

  const handleClear = () => {
    setValue('routerId', '');
    setValue('routerName', '');
    setValue('module', 'all');
    setTotalCount(0);
    setRowData([]);
  };

  const handleNavigate = (event: { data: RouterRow }) => {
    const {
      api_rter_id,
      api_rter_nm,
      intt_id,
      rter_strm_cd,
      rter_biz_cls_cd,
      rter_dtl_cls_cd,
    } = event.data;
    setApiMainParams({
      routerId: api_rter_id,
      apiId: '',
      userQuestion: '',
      paramSetId: '',
    });
    saveRouter({
      routerName: api_rter_nm || '',
      intentId: intt_id || '',
      stream: rter_strm_cd || '',
      module: rter_biz_cls_cd || '',
      pageTitle: rter_dtl_cls_cd || '',
      apis: [],
    });
    setRouterSearchParams({
      routerId: watch('routerId'),
      routerName: watch('routerName'),
      module: watch('module'),
      page: paginationModel.page,
      pageSize: paginationModel.pageSize,
    });

    router.push(`/management/api-main`);
  };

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

  const columnDefs: ColDef[] = useMemo(
    () => [
      {
        headerName: t('API Router ID'),
        field: 'api_rter_id',
        width: 180,
      },
      { headerName: t('Endpoint'), field: 'endpoint', width: 350 },
      { headerName: t('Intent Title'), field: 'intent_title', flex: 1 },
      { headerName: t('Router Description'), field: 'api_rter_des', flex: 1 },
      {
        headerName: t('Router Step Seq'),
        field: 'rter_step_seq',
        width: 140,
      },
      { headerName: t('Router Name'), field: 'api_rter_nm', flex: 1 },
      { headerName: t('Type Code'), field: 'rter_step_tp_cd', width: 120 },
      { headerName: t('Stream'), field: 'rter_strm_nm', width: 150 },
      {
        headerName: t('Continue on Error'),
        field: 'ctnu_on_err_yn',
        width: 150,
      },
      { field: 'rter_strm_cd', hide: true },
      { field: 'rter_biz_cls_cd', hide: true },
      { field: 'rter_dtl_cls_cd', hide: true },
    ],
    [t],
  );

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {loading && <AppLoadingOverlay loading={loading} />}
      {/* 🔹 Top Search Area */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Router ID')}
          size="small"
          placeholder=""
          {...register('routerId')}
        />
        <InputWithLabel
          label={t('Router Name')}
          size="small"
          placeholder=""
          {...register('routerName')}
        />
        <MultiSelectWithLabel
          label={t('Module')}
          size="small"
          options={moduleOptions}
          value={watch('module') ?? ''}
          sx={{ width: 160 }}
          {...register('module')}
        />
      </SearchArea>
      <SectionArea>
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Router View List')}
          <Box component="span">({totalCount})</Box>
        </Typography>
        <Box sx={{ p: 0, width: '100%', flex: 1, minHeight: 0 }}>
          <AgGridReact
            {...defaultGridOptions}
            context={{ highlightReadOnly: false }}
            rowData={rowData}
            columnDefs={columnDefs}
            noRowsOverlayComponentParams={{
              message: t('No Router data'),
            }}
            onRowDoubleClicked={handleNavigate}
          />
        </Box>
        {/* Grid Pagination Component */}
        <GridPagination
          currentPage={paginationModel.page}
          totalCount={totalCount}
          pageSize={paginationModel.pageSize}
          pageSizeOptions={[50, 100, 200, 500]}
          onPaginationChange={onPaginationChange}
        />
      </SectionArea>
      <FooterArea></FooterArea>
    </Box>
  );
};

export default RouterViewListPage;
