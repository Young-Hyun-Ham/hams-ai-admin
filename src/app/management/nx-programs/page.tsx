'use client';
import {
  Box,
  Button,
  Portal,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import {
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridColDef,
  GridPaginationModel,
} from '@mui/x-data-grid';
import { GridRowId } from '@mui/x-data-grid';
import { DataGrid } from '@mui/x-data-grid';
import { GridRowSelectionModel } from '@mui/x-data-grid';
import { useGridApiRef } from '@mui/x-data-grid';
import { GridRowParams } from '@mui/x-data-grid';

import { AlertDialog } from './components/AlertDialog';

import FilterBar from '@/app/management/intent/components/FilterBar';
import { FilterState } from '@/lib/types/intent';
import { COLORS } from '@/lib/theme';
import { nxApiService } from '@/lib/api/services/nxApiService';
import { NxApis } from '@/lib/types/nxApis';
import { nxProgramService } from '@/lib/api/services/nxProgramService';
import { NxProgramsRes } from '@/lib/types/nxPrograms';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

export default function Page() {
  const [loading, setLoading] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterState>({
    stream: '',
    module: 'all',
    pageTitle: 'all',
    search: '',
  });
  //const [nxApiData, setNxApiData] = useState<NxApis[]>([]);

  const [nxProgramData, setNxProgramData] = useState<NxProgramsRes[]>([]);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 50,
  });
  const [rowSelectionModel, setRowSelectionModel] =
    useState<GridRowSelectionModel>({ type: 'include', ids: new Set() });
  const [open, setOpen] = useState(false);
  const [selectedApis, setSelectedApis] = useState<NxApis[]>([]);
  const [totalRows, setTotalRows] = useState(0);
  const isMounted = useRef(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDto, setSelectedDto] = useState<string | undefined>('');
  const [toast, setToast] = useState<string | null>(null);

  const apiRef = useGridApiRef();

  const columns: GridColDef<NxProgramsRes>[] = [
    {
      ...GRID_CHECKBOX_SELECTION_COL_DEF,
      renderHeader: () => <strong>Select</strong>,
      headerAlign: 'center',
      align: 'center',
      width: 70,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
    },
    { field: 'pgm_nr', headerName: 'Program No', flex: 0.5, minWidth: 120 },
    { field: 'pgm_tcd', headerName: 'T-Code', flex: 0.5, minWidth: 120 },
    {
      field: 'pgm_nm',
      headerName: 'Program Name',
      flex: 1.2,
      minWidth: 300,
    },
    { field: 'intt_id', headerName: 'Intent ID', flex: 0.5, minWidth: 120 },
    {
      field: 'pgm_app_cd',
      headerName: 'Type',
      flex: 0.5,
      minWidth: 100,
    },
    { field: 'pgm_sub_sys_cd', headerName: 'Module', flex: 0.5, minWidth: 100 },
    {
      field: 'biz_cfg_div_cd',
      headerName: 'Application Type',
      flex: 0.5,
      minWidth: 100,
    },
  ];

  const handlePaginationChange = (model: GridPaginationModel) => {
    setPaginationModel((prev) => ({
      ...prev,
      pageSize: model.pageSize,
      page: model.pageSize !== prev.pageSize ? 0 : model.page,
    }));
  };

  const handleSearchAction = async (data: FilterState) => {
    try {
      setLoading(true);
      data.page = paginationModel.page;
      data.pageSize = paginationModel.pageSize;
      setFilter(data);
      setRowSelectionModel({ type: 'include', ids: new Set() });
      //const res = await nxApiService.getNxApisManagement(data);
      const res = await nxProgramService.getNxPgmManagement(data);
      const rows: NxProgramsRes[] = (res.items as NxProgramsRes[]).map(
        (item, index) => ({
          ten_id: item.ten_id,
          stg_id: item.stg_id,
          pgm_nr: item.pgm_nr,
          pgm_tcd: item.pgm_tcd,
          pgm_nm: item.pgm_nm,
          intt_id: item.intt_id,
          pgm_app_cd: item.pgm_app_cd,
          pgm_sub_sys_cd: item.pgm_sub_sys_cd,
          biz_cfg_div_cd: item.biz_cfg_div_cd,
        }),
      );

      //setTotalRows(res.length > 0 ? res[0].totalRows : 0);
      setTotalRows(res.total);
      setNxProgramData(rows);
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
      console.error('Error create Intent for API: ', error);
    } finally {
      setLoading(false);
      setToast('Create Intent succesfully!');
    }
  };

  const createIntentOnClick = () => {
    const selectedMap: Map<GridRowId, NxApis> = apiRef?.current
      ? apiRef.current.getSelectedRows()
      : new Map();
    const selectedList: NxApis[] = selectedMap
      ? Array.from(selectedMap.values())
      : [];
    setSelectedApis(selectedList);
    const isExist = selectedList.some((item) => item.intentId !== undefined);
    if (isExist) {
      setOpen(true);
    } else {
      handleCreateIntentAction(selectedList);
    }
  };

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    handleSearchAction(filter);
  }, [paginationModel]);

  const handleRowDoubleClick = (params: GridRowParams) => {
    setSelectedDto((params.row as NxApis).dtoId);
    setOpenDialog(true);
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <AlertDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          handleCreateIntentAction(selectedApis);
          setOpen(false);
        }}
      />
      <Snackbar
        open={!!toast}
        autoHideDuration={2000}
        onClose={() => setToast(null)}
        message={toast ?? ''}
      />
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        p={1.5}
      >
        <FilterBar
          setData={setFilter}
          setLoading={setLoading}
          onSearch={handleSearchAction}
        />
      </Box>
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        p={1.5}
        mt={1.5}
        display={'flex'}
        flexDirection={'column'}
        height={'100%'}
      >
        <Box>
          <Stack
            direction={'row'}
            justifyContent={'space-between'}
            alignItems={'center'}
            mb={0.5}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 600,
              }}
            >
              API ({totalRows})
            </Typography>
          </Stack>
          <DataGrid
            apiRef={apiRef}
            editMode="row"
            rows={nxProgramData}
            columns={columns}
            getRowId={(r) => r.pgm_nr}
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              setRowSelectionModel(newRowSelectionModel);
            }}
            onRowDoubleClick={handleRowDoubleClick}
            disableColumnSorting
            showColumnVerticalBorder
            showCellVerticalBorder
            disableRowSelectionOnClick
            keepNonExistentRowsSelected
            checkboxSelection
            rowCount={totalRows}
            pageSizeOptions={[50, 100]}
            paginationModel={paginationModel}
            paginationMode="server"
            onPaginationModelChange={handlePaginationChange}
            sx={{
              height: '445px',
              '& .MuiDataGrid-row.Mui-selected:hover': {
                backgroundColor: COLORS.grey[100],
              },
              '& .MuiDataGrid-columnHeader': {
                backgroundColor: '#D3D9EC',
              },
              '&.MuiDataGrid-root': {
                padding: 0,
                borderRadius: 0,
              },
            }}
          />
        </Box>
      </Box>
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
            variant="contained"
            onClick={createIntentOnClick}
            sx={{
              borderRadius: '9999px',
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '14px',
              paddingY: 0.5,
              paddingX: 1.5,
              //   color: '#5f6368',
              borderColor: '#dadce0',
              backgroundColor: '#FFA500',
              '&:hover': {
                borderColor: '#c7c7c7',
                backgroundColor: '#f8f9fa',
              },
            }}
          >
            Create Intent
          </Button>
        </Box>
      </Portal>
    </Box>
  );
}
