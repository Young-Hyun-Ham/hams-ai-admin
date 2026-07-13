'use client';

import React, { useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';

import type { ColDef, ICellRendererParams } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { NxApis } from '@/lib/types/nxApis';

export interface NxApiGridProps {
  rowData: NxApis[];
  onRowsChange: (row: NxApis) => void;
}

interface CustomFormatParams extends ICellRendererParams<NxApis> {
  onRowsChange: (row: NxApis) => void;
}

function CustomFormatActionRenderer(params: CustomFormatParams) {
  const { onRowsChange } = params;
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRowsChange(params.data ? params.data : ({} as NxApis));
  };

  return (
    <IconButton
      size="small"
      onClick={handleClick}
      sx={{
        width: '100%',
        height: '100%',
        borderRadius: 1,
        '&:hover': { backgroundColor: 'action.hover' },
      }}
    >
      <AddIcon fontSize="medium" color="action" />
    </IconButton>
  );
}

const NxApiGrid = ({ rowData, onRowsChange }: NxApiGridProps) => {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<NxApis>>(null);

  const columnDefs = useMemo<ColDef<NxApis>[]>(
    () => [
      {
        headerName: t('ID'),
        field: 'id',
        hide: true,
      },
      {
        headerName: t('End Point'),
        field: 'endPoint',
        width: 368,
        editable: false,
      },
      {
        headerName: t('Intent ID'),
        field: 'intentId',
        width: 220,
        editable: true,
        cellEditorParams: {
          required: true,
        },
        valueSetter: (params) => {
          if (!params.newValue) return false;
          params.data.intentId = params.newValue;
          return true;
        },
      },
      {
        headerName: t('Intent Title'),
        field: 'intentTil',
        width: 400,
        editable: true,
        cellEditorParams: {
          required: true,
        },
      },
      {
        colId: 'addAction',
        headerName: t('Add'),
        width: 64,
        minWidth: 64,
        maxWidth: 64,
        sortable: false,
        filter: false,
        resizable: false,
        cellRenderer: CustomFormatActionRenderer,
        cellRendererParams: {
          onRowsChange,
        },
      },
    ],
    [t, onRowsChange],
  );

  const gridContext = useMemo(
    () => ({
      t,
      highlightReadOnly: false,
    }),
    [t],
  );

  return (
    <Box
      className="ag-theme-quartz"
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        p: 1,
        '& .ag-header': {
          borderTop: '1px solid #e0e0e0',
          backgroundColor: 'white',
        },
        '& .ag-root-wrapper': {
          border: 'none',
          borderRadius: 0,
        },
      }}
    >
      <AgGridReact<NxApis>
        ref={gridRef}
        {...defaultGridOptions}
        context={gridContext}
        rowData={rowData}
        columnDefs={columnDefs}
        pagination={false}
        paginationPageSize={20}
        noRowsOverlayComponentParams={{
          message: t('Please search API'),
        }}
      />
    </Box>
  );
};

export default React.memo(NxApiGrid);
