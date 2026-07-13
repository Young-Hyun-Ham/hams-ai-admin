import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Box, Chip, IconButton } from '@mui/material';
import { ICellRendererParams, ColDef } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { CellClassParams } from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

import { stringToHexColor } from '../components/RedisListExpand';

import { redisService } from '@/lib/api/services/redisService';
import { columnTypes, defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { RedisMonitoringDetailRow } from '@/lib/types/redis';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';

const ChipCellRenderer = (
  params: ICellRendererParams<RedisMonitoringDetailRow, string>,
) => {
  const value = params.value;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        justifyContent: 'center',
      }}
    >
      <Chip
        label={value}
        size="small"
        sx={{ backgroundColor: stringToHexColor(value || ''), borderRadius: 1 }}
      />
    </Box>
  );
};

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
        disabled={params.data.status !== 'Fail'}
        color={params.data.status === 'Fail' ? 'primary' : 'default'}
      >
        <RestartAltIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

const cssCellCenter = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

const ExpandGridRowDetail = (params: any) => {
  const { t } = useTranslation();
  const currentRowData = params.data.parentData;
  const currentRowId = currentRowData?.id;
  const [rowData, setRowData] = useState<RedisMonitoringDetailRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { showSnackbar } = useAlert();

  const fetchData = useCallback(async () => {
    if (!currentRowData?.id) return;

    setLoading(true);
    try {
      const result = await redisService.getRedisMonitoringDetail(currentRowId);
      setRowData(result);
    } catch (err) {
      showSnackbar('error', 'Something wrong!!!');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const handleRestart = useCallback(async (data: any) => {
    setLoading(true);
    try {
      const res = await redisService.restartSchedule(data);
      if (res) {
        const isSuccess = res.status === 'success';
        const msg =
          typeof res.message === 'string'
            ? res.message
            : JSON.stringify(res.message);
        showSnackbar(isSuccess ? 'success' : 'error', msg);
      }
    } catch (err) {
      showSnackbar('error', 'Something wrong!!!');
    } finally {
      setLoading(false);
    }
  }, []);

  const [columnDefs] = useState<ColDef[]>([
    {
      field: 'seq',
      headerName: 'Seq',
      width: 100,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'status',
      headerName: t('Status'),
      width: 100,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'message',
      headerName: t('Message'),
      minWidth: 300,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'redisKey',
      headerName: t('Redis Key'),
      minWidth: 400,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'dataType',
      headerName: t('Data Type'),
      cellRenderer: ChipCellRenderer,
      width: 100,
      cellStyle: { textAlign: 'center' },
    },
    {
      field: 'fieldData',
      headerName: t('Field Data'),
      cellStyle: { textAlign: 'center' },
      flex: 1,
    },
    {
      field: '',
      headerName: t('Restart'),
      cellRenderer: (params: any) => RestartCellRenderer(params),
      width: 100,
      onCellClicked: (params) => {
        if (params.data.status === 'Fail') {
          console.log('Restarting:', params.data.status);
          handleRestart(params.data);
        }
      },
    },
  ]);

  const defaultColDef: ColDef = useMemo<ColDef>(
    () => ({
      ...defaultGridOptions.defaultColDef,
      minWidth: 50,
      resizable: true,
      autoHeight: true,
    }),
    [],
  );

  // const { parentData } = props.data;

  return (
    <Box
      p={2}
      height="100%"
      sx={{
        '& .ag-header-cell-label': {
          justifyContent: 'center !important',
        },
        '& .ag-cell:not(.ag-cell-inline-editing).cell-disabled': {
          background: '#f5f5f5',
        },
      }}
    >
      <AppLoadingOverlay loading={loading} />
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        columnTypes={columnTypes}
        suppressRowHoverHighlight
        {...defaultGridOptions}
        defaultColDef={defaultColDef}
        context={{ highlightReadOnly: false }}
      />
    </Box>
  );
};

export default ExpandGridRowDetail;
