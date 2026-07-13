'use client';
import { Box, Button, Portal, Stack, Typography } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';

import EditDtoPopup from './components/EditDtoPopup';

import useAlert from '@/lib/hooks/useAlert';
import FilterBar from '@/app/management/intent/components/FilterBar';
import { FilterState } from '@/lib/types/intent';
import { COLORS } from '@/lib/theme';
import { nxApiService } from '@/lib/api/services/nxApiService';
import { NxApis } from '@/lib/types/nxApis';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import GridPagination from '@/components/GridPagination/GridPagination';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

export default function Page() {
  const { showSnackbar, showConfirm } = useAlert();
  const gridRef = useRef<AgGridReact>(null);
  const { t } = useTranslation(); // i18n
  const [loading, setLoading] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterState>({
    stream: '',
    module: 'all',
    pageTitle: 'all',
    search: '',
  });
  const [nxApiData, setNxApiData] = useState<NxApis[]>([]);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 50,
  });
  const prevPaginationRef = useRef(paginationModel);
  const [rowSelectionModel, setRowSelectionModel] = useState<{
    type: string;
    ids: Set<string>;
  }>({ type: 'include', ids: new Set() });
  const [totalRows, setTotalRows] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDto, setSelectedDto] = useState<string>('');

  const columnDefs: ColDef<NxApis>[] = useMemo(
    () => [
      { field: 'endPoint', headerName: t('End Point'), flex: 1, minWidth: 230 },
      {
        field: 'intentId',
        headerName: t('Intent ID'),
        flex: 0.5,
        minWidth: 120,
      },
      {
        field: 'intentTil',
        headerName: t('Intent Title'),
        flex: 0.5,
        minWidth: 130,
      },
      { field: 'buttonId', headerName: t('Button ID'), width: 110 },
      {
        field: 'description',
        headerName: t('Description'),
        flex: 1.2,
        minWidth: 300,
      },
      { field: 'buttonName', headerName: t('Button Name'), width: 120 },
      { field: 'dto', headerName: t('Dto'), minWidth: 100, flex: 0.3 },
    ],
    [t], // Dependency array: Re-compute when translation changes
  );

  const handleSearchAction = async (data: FilterState) => {
    try {
      setLoading(true);
      data.page = paginationModel.page;
      data.pageSize = paginationModel.pageSize;
      setFilter(data);
      setRowSelectionModel({ type: 'include', ids: new Set() });
      const res = await nxApiService.getNxApisManagement(data);
      setTotalRows(res.length > 0 ? res[0].totalRows : 0);
      setNxApiData(res);
    } catch (error) {
      console.error('Error fetching Data List: ', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIntentAction = async (selectedList: NxApis[]) => {
    try {
      setLoading(true);
      await nxApiService.createIntent(selectedList);
      await handleSearchAction(filter);
    } catch (error) {
      console.error(error);
      showSnackbar('error', 'Error create Intent for API');
    } finally {
      setLoading(false);
      showSnackbar('success', 'Create Intent succesfully!');
    }
  };

  const createIntentOnClick = async () => {
    const selectedList: NxApis[] = gridRef.current?.api.getSelectedRows() || [];
    const isExist = selectedList.some((item) => item.intentId !== undefined);
    if (isExist) {
      const confirmed = await showConfirm(
        'Alert',
        'An item has already been created with an Intent ID. Are you sure you want to remove and recreate existing information?',
        'Create Intent',
      );
      if (!confirmed) return;
    }
    handleCreateIntentAction(selectedList);
  };

  useEffect(() => {
    if (prevPaginationRef.current === paginationModel) {
      return;
    }
    prevPaginationRef.current = paginationModel;
    handleSearchAction(filter);
  }, [paginationModel]);

  const handleRowDoubleClick = (params: any) => {
    setSelectedDto(params.row.dtoId);
    setOpenDialog(true);
  };

  const onPaginationChange = (page: number, pageSize: number) => {
    setPaginationModel((prev) => {
      const adjustedPage = page > 0 ? page - 1 : 0;

      if (prev.page === adjustedPage && prev.pageSize === pageSize) {
        return prev;
      }

      return {
        page: prev.pageSize !== pageSize ? 0 : adjustedPage,
        pageSize: pageSize,
      };
    });
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <EditDtoPopup
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        dtoId={selectedDto}
      />
      <FilterBar
        setData={setFilter}
        setLoading={setLoading}
        onSearch={handleSearchAction}
      />
      <SectionArea>
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('API')}
          <Box component="span">({totalRows})</Box>
        </Typography>
        <Box className="ag-theme-alpine" sx={{ height: '85%', width: '100%' }}>
          <AgGridReact
            {...defaultGridOptions}
            ref={gridRef}
            pagination={false}
            // Data & Columns
            rowData={nxApiData}
            columnDefs={columnDefs}
            // Identity & Selection
            getRowId={(params) => params.data.id.toString()}
            context={{ highlightReadOnly: false }}
            rowSelection={{
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
            }}
            onSelectionChanged={() => {
              const selectedNodes = gridRef.current?.api.getSelectedNodes();
              const selectedIds = (selectedNodes || [])
                .map((node) => node.id)
                .filter((id): id is string => id !== undefined);

              setRowSelectionModel({
                type: 'include',
                ids: new Set(selectedIds),
              });
            }}
            // Events
            onRowDoubleClicked={(params) => {
              handleRowDoubleClick({
                row: params.data,
                id: params.data.id,
              } as any);
            }}
          />
          {/* Grid Pagination Component */}
          <GridPagination
            currentPage={paginationModel.page + 1}
            totalCount={totalRows}
            pageSize={paginationModel.pageSize}
            pageSizeOptions={[50, 100, 200, 500]}
            onPaginationChange={onPaginationChange}
          />
        </Box>
      </SectionArea>
      <FooterArea>
        <Button
          variant="contained"
          onClick={createIntentOnClick}
          sx={{
            px: '12px',
            py: '4px',
            fontWeight: 500,
            fontSize: '13px',
          }}
        >
          {t('Create Intent')}
        </Button>
      </FooterArea>
    </Box>
  );
}
