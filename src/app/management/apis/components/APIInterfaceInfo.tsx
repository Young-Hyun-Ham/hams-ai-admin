'use client';

import React, { useMemo, useCallback, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ICellRendererParams,
  SelectionChangedEvent,
} from 'ag-grid-community';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Chip,
  DialogActions,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { GridPagination } from '@/components/GridPagination/GridPagination';

export type KeyItem = {
  id: string;
  http_sts_cd: string;
  http_sts_nm: string;
  http_err_msg: string;
  api_item_val: string;
  ext_sndr_id: string;
  rcpt_id: string;
  api_intf_id: string;
  api_snd_tms: string;
  json_data_des: string;
  [key: string]: any;
};

interface APIInterfaceInfoProps {
  rowData: KeyItem[];
  totalCount: number;
  pagination: {
    page: number;
    pageSize: number;
  };
  onPaginationChange: (page: number, pageSize: number) => void;
}

export default function APIInterfaceInfo({
  rowData,
  totalCount,
  pagination,
  onPaginationChange,
}: APIInterfaceInfoProps) {
  const { t } = useTranslation();

  const [openJson, setOpenJson] = useState(false);
  const [jsonData, setJsonData] = useState<any>(null);
  const handleOpenJson = (raw: any) => {
    try {
      setJsonData(typeof raw === 'string' ? JSON.parse(raw) : raw);
    } catch {
      setJsonData(raw);
    }
    setOpenJson(true);
  };
  const handleCloseJson = () => {
    setOpenJson(false);
    //setJsonData(null);
  };

  // Column Definitions
  const columnDefs = useMemo<ColDef[]>(() => {
    const fixedCols: ColDef[] = [
      {
        field: 'http_sts_cd',
        headerName: t('HTTP Status'),
        width: 200,
        pinned: 'left',
        cellRenderer: (params: ICellRendererParams) => {
          const val_cd = params.data?.http_sts_cd ?? '';
          const val_nm = params.data?.http_sts_nm ?? '';
          const is200 = val_cd === '200';
          return (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1,
                overflow: 'hidden',
              }}
            >
              <Chip
                label={val_cd}
                size="small"
                sx={{
                  fontWeight: 600,
                  minWidth: '70px',
                  bgcolor: is200 ? '#B9F6CA' : '#FECDD2',
                  color: is200 ? '#000' : '#D32F2F',
                  borderRadius: '12px',
                  height: '24px',
                  fontSize: '0.75rem',
                }}
              />
              <Typography variant="body2" noWrap>
                {val_nm}
              </Typography>
            </Box>
          );
        },
      },

      {
        field: 'http_err_msg',
        headerName: t('Error Message'),
        flex: 1,
        width: 300,
        cellRenderer: (params: ICellRendererParams) => {
          const val = params.value;
          const isEmpty =
            val === null || val === undefined || String(val).trim() === '';

          return (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                px: 1,
                bgcolor: isEmpty ? '#F5F5F5' : 'transparent',
                color: 'text.primary',
              }}
            >
              <Typography variant="body2" noWrap>
                {isEmpty ? '' : val}
              </Typography>
            </Box>
          );
        },
      },
      { field: 'api_item_val', headerName: t('API Item'), flex: 1, width: 200 },
      { field: 'ext_sndr_id', headerName: t('Sender'), width: 180 },
      { field: 'rcpt_id', headerName: t('Receiver'), width: 180 },
      { field: 'api_intf_id', headerName: t('API ID'), width: 180 },
      {
        field: 'api_snd_tms',
        headerName: t('Called At'),
        width: 180,
        type: 'dateTimeColumn',
        cellEditor: 'agDateCellEditor',
      },
    ];

    return [...fixedCols];
  }, [t]);

  const getRowId = useCallback((params: any) => {
    return params.data.id;
  }, []);

  const defaultColDef = useMemo<ColDef>(() => {
    return {
      ...defaultGridOptions.defaultColDef,
      resizable: true,
      sortable: true,
      filter: true,
    };
  }, []);

  return (
    <Box display="flex" flexDirection="column" height="93%">
      <Typography variant="subtitle1" component="h1" fontWeight="bold">
        {t('API Call History')}
        <Box component="span">({totalCount})</Box>
      </Typography>

      <Box className="ag-theme-alpine" sx={{ flex: 1, width: '100%' }}>
        <AgGridReact<KeyItem>
          rowData={rowData}
          columnDefs={columnDefs}
          getRowId={getRowId}
          {...defaultGridOptions}
          context={{ highlightReadOnly: false }}
          pagination={false}
          defaultColDef={defaultColDef}
          animateRows={true}
          onRowDoubleClicked={(event: any) => {
            handleOpenJson(event.data?.json_data_des);
          }}
        />

        <GridPagination
          currentPage={pagination.page}
          totalCount={totalCount}
          pageSize={pagination.pageSize}
          pageSizeOptions={[20, 50, 100, 200, 500]}
          onPaginationChange={onPaginationChange}
        />
      </Box>
      <Dialog
        open={openJson}
        onClose={handleCloseJson}
        maxWidth="md"
        fullWidth
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <DialogTitle
          sx={{
            px: 2,
            py: 1.5,
            fontWeight: 600,
            fontSize: 16,
            borderBottom: '1px solid #E0E0E0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          JSON Data
          <Typography
            component="span"
            sx={{
              cursor: 'pointer',
              fontSize: 18,
              color: '#666',
              '&:hover': { color: '#000' },
            }}
            onClick={handleCloseJson}
          >
            ✕
          </Typography>
        </DialogTitle>

        <DialogContent
          sx={{
            p: 0,
          }}
        >
          <Box
            sx={{
              p: 2,
              backgroundColor: '#FFFFFF',
              height: 450,
            }}
          >
            <Box
              sx={{
                border: '1px solid rgba(0, 0, 0, 0.23)',
                borderRadius: '5px',
                overflow: 'hidden',
                height: '100%',
              }}
            >
              <Editor
                language="json"
                value={jsonData ? JSON.stringify(jsonData, null, 2) : ''}
                options={{
                  readOnly: true,
                  domReadOnly: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  wordWrap: 'on',
                  automaticLayout: true,
                  scrollBeyondLastLine: false,
                  theme: 'vs',
                }}
                height="100%"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions
          sx={{
            px: 3,
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            borderTop: '1px solid #e0e0e0',
          }}
        >
          <Button
            onClick={handleCloseJson}
            variant="outlined"
            sx={{
              width: '76px',
              minWidth: '76px',
              height: '30px',
              fontSize: '13px',
              p: 0,
              color: '#000',
              borderColor: '#000',
            }}
          >
            {t('CLOSE')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
