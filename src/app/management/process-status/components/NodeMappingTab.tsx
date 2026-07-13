import React, { useCallback, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Typography, Button } from '@mui/material';
import SyncIcon from '@mui/icons-material/Sync';
import { ColDef } from 'ag-grid-community';
import { NodeMappingTabProps } from '@/lib/types/chatPrgrSts';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { useTranslation } from 'react-i18next';

export function NodeMappingTab({
  rowData,
  stepCodeOptions,
  onRowsChange,
  syncNodesOfAgent,
}: NodeMappingTabProps) {
  const { t } = useTranslation();

  const handleCellValueChanged = useCallback(
    (params: any) => {
      if (params.oldValue === params.newValue) return;

      const updated = [...rowData];
      const index = updated.findIndex(
        (r) => r.flowise_nd_id === params.data.flowise_nd_id,
      );

      if (index !== -1) {
        updated[index] = { ...params.data, _isEdit: true };
        onRowsChange(updated);
      }
    },
    [rowData, onRowsChange],
  );

  const columnDefs = useMemo(
    () =>
      [
        {
          headerName: t('Node ID'),
          field: 'flowise_nd_id',
          width: 180,
          cellStyle: {
            color: '#bbb',
            fontStyle: 'italic',
            fontFamily: 'monospace',
          },
        },
        {
          headerName: t('Node Name'),
          field: 'flowise_nd_nm',
          flex: 1,
          cellStyle: { fontWeight: 500 },
        },
        {
          field: 'chat_prog_step_id',
          headerName: t('Step Code'),
          editable: true,
          type: 'selectColumn',
          cellEditorParams: {
            options: [
              { label: t('Not selected'), value: null },
              ...stepCodeOptions.map((opt) => ({
                label: opt.chat_prog_step_cd,
                value: opt.chat_prog_step_id,
              })),
            ],
          },
          cellRendererParams: () => ({
            options: [
              { label: '', value: null },
              ...stepCodeOptions.map((opt) => ({
                label: opt.chat_prog_step_cd,
                value: opt.chat_prog_step_id,
              })),
            ],
          }),
        },
      ] as ColDef[],
    [stepCodeOptions, t],
  );

  return (
    <Box
      className="ag-theme-quartz"
      height="100%"
      display="flex"
      flexDirection="column"
      borderRadius={1}
    >
      <Box
        px={1.5}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Agent Nodes')}
          <Box component="span">({rowData.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<SyncIcon />}
          onClick={syncNodesOfAgent}
        >
          {t('Sync Agent Nodes')}
        </Button>
      </Box>

      <Box sx={{ flexGrow: 1, width: '100%', minHeight: 0 }}>
        <div
          className="ag-theme-alpine"
          style={{ height: '100%', width: '100%' }}
        >
          <AgGridReact
            {...defaultGridOptions}
            context={{ highlightReadOnly: false }}
            rowData={rowData}
            columnDefs={columnDefs}
            onCellValueChanged={handleCellValueChanged}
            getRowId={(params) => params.data.flowise_nd_id}
            stopEditingWhenCellsLoseFocus={true}
          />
        </div>
      </Box>
    </Box>
  );
}
