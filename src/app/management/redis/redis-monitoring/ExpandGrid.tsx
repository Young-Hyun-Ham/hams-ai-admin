import React, { useState, useMemo, useCallback, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ICellRendererParams,
  IsFullWidthRowParams,
  RowHeightParams,
} from 'ag-grid-community';
import { IconButton, Box } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import { useTranslation } from 'react-i18next';

import ExpandGridRowDetail from './ExpandGridRowDetail';

import { columnTypes, defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { RedisMonitoringRow } from '@/lib/types/redis';

interface ProductGridProps {
  items: RedisMonitoringRow[];
}

const ExpandGrid = ({ items }: ProductGridProps) => {
  const { t } = useTranslation();
  const allData = useMemo(() => {
    return items;
  }, [items]);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const gridRef = useRef<AgGridReact<RedisMonitoringRow>>(null);

  const rowData = useMemo(() => {
    const rowsToDisplay: RedisMonitoringRow[] = [];

    allData.forEach((parent) => {
      rowsToDisplay.push({ ...parent, isDetailRow: false });

      if (expandedRowId === parent.id) {
        rowsToDisplay.push({
          id: `detail_${parent.id}`,
          isDetailRow: true,
          parentData: parent,
        });
      }
    });

    return rowsToDisplay;
  }, [allData, expandedRowId]);

  const toggleRow = useCallback((id: string = 'none') => {
    if (id === 'none') return;

    setExpandedRowId((prevId) => (prevId === id ? null : id));

    setTimeout(() => {
      if (gridRef.current && gridRef.current.api) {
        const rowNode = gridRef.current.api.getRowNode(id);
        if (rowNode) {
          gridRef.current.api.ensureNodeVisible(rowNode, 'top');
        }
      }
    }, 0);
  }, []);

  const ExpandCellRenderer = (
    params: ICellRendererParams<RedisMonitoringRow, string>,
  ) => {
    if (params?.data?.isDetailRow) return null;
    const { expandedRowId } = params.context;
    const isExpanded = expandedRowId === params?.data?.id;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton
          size="small"
          onClick={() => toggleRow(params?.data?.id)}
          sx={{ p: 0 }}
        >
          {isExpanded ? <KeyboardArrowDownIcon /> : <KeyboardArrowRightIcon />}
        </IconButton>
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
          <span>{params.value}</span>
          <br />
          <span>{params?.data?.id}</span>
        </div>
      </Box>
    );
  };

  const columnDefs = useMemo<ColDef[]>(() => {
    return [
      {
        field: 'scheduleName',
        headerName: t('Schedule Name'),
        flex: 1,
        width: 250,

        wrapText: true,
        autoHeight: true,
        cellClass: 'two-line-limit',
        cellRenderer: ExpandCellRenderer,
        // equals: () => false,
        cellRendererParams: {
          activeId: expandedRowId,
        },
      },
      {
        field: 'executionType',
        headerName: t('Execution Type'),
        width: 150,
      },
      {
        field: 'executionStatus',
        headerName: t('Execution Status'),
        width: 150,
      },
      {
        field: 'resultMessage',
        headerName: t('Result Message'),
        width: 250,
      },
      {
        field: 'executionDate',
        headerName: t('Execution Date'),
        width: 250,
      },
      {
        field: 'nextExecutionDate',
        headerName: t('Next Execution Date'),
        width: 250,
      },
    ];
  }, [expandedRowId, t]);

  const isFullWidthRow = useCallback(
    (params: IsFullWidthRowParams<RedisMonitoringRow>) =>
      params.rowNode?.data?.isDetailRow || false,
    [],
  );
  const fullWidthCellRenderer = useMemo(() => ExpandGridRowDetail, []);
  const getRowHeight = useCallback(
    (params: RowHeightParams<RedisMonitoringRow>) =>
      params?.data?.isDetailRow ? 160 : 50,
    [],
  );

  const defaultColDef: ColDef = useMemo<ColDef>(
    () => ({
      ...defaultGridOptions.defaultColDef,
      sortable: false,
    }),
    [],
  );

  return (
    <Box
      className="ag-theme-material"
      sx={{
        height: '100%',
        width: '100%',
        '& .ag-cell:not(.ag-cell-inline-editing).cell-disabled': {
          background: 'white',
        },
      }}
    >
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        columnTypes={columnTypes}
        context={{
          expandedRowId: expandedRowId,
          highlightReadOnly: false,
        }}
        isFullWidthRow={isFullWidthRow}
        fullWidthCellRenderer={fullWidthCellRenderer}
        fullWidthCellRendererParams={{}}
        getRowHeight={getRowHeight}
        getRowId={(params) => params.data.id.toString()}
        suppressScrollOnNewData={true}
        suppressRowHoverHighlight
        {...defaultGridOptions}
        defaultColDef={defaultColDef}
      />
    </Box>
  );
};

export default ExpandGrid;
