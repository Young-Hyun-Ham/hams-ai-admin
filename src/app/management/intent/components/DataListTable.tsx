'use client';

import React from 'react';
import { Box, Stack, Typography, Divider } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  GridReadyEvent,
  CellValueChangedEvent,
} from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

interface BaseRowModel {
  id: string | number;
}

type GenericDataTableProps<T extends BaseRowModel> = {
  rows: T[];
  columns: ColDef<T>[];
  handleRowDoubleClick?: (data: T) => void;
  onCellValueChanged?: (event: CellValueChangedEvent<T>) => void;
  title: string;
  total?: number;
  noRowsOverlayMessage?: string;
  action?: React.ReactNode;
  onGridReady?: (params: GridReadyEvent<T>) => void;
};

export default function DataListTable<T extends BaseRowModel>({
  rows,
  columns,
  handleRowDoubleClick,
  onCellValueChanged,
  title,
  total,
  noRowsOverlayMessage,
  action,
  onGridReady,
}: GenericDataTableProps<T>) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Stack
        direction={'row'}
        justifyContent={'space-between'}
        alignItems={'center'}
        mb={0.5}
      >
        {total != undefined ? (
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {title}
            <Box component="span">({total})</Box>
          </Typography>
        ) : (
          <Typography variant="subtitle1" fontWeight={500} fontSize={14}>
            {title}
          </Typography>
        )}
        {action}
      </Stack>
      <Divider />
      <AgGridReact
        {...defaultGridOptions}
        rowData={rows}
        columnDefs={columns}
        getRowId={(p: any) => p.data.id.toString()}
        onGridReady={onGridReady}
        onRowDoubleClicked={(e: any) => {
          if (e.data) {
            handleRowDoubleClick?.(e.data);
          }
        }}
        onCellValueChanged={onCellValueChanged}
        singleClickEdit={true}
        stopEditingWhenCellsLoseFocus={true}
        suppressMovableColumns={true}
        context={{ highlightReadOnly: false }}
        noRowsOverlayComponentParams={{
          message: noRowsOverlayMessage ?? noRowsOverlayMessage,
        }}
      />
    </Box>
  );
}
