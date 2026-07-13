'use client';

/* ============================ External Libraries ============================ */
import { useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import GridHeader from './GridHeader';
import { CustomNoRowsOverlay } from '../../../../components/grid/CustomNoRowsOverlay';

import type {
  ColDef,
  RowDragEndEvent,
  GridApi,
  CellClassParams,
  CellStyle,
} from 'ag-grid-community';

/* ============================ Types & Config ============================ */
import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { DetailCodeRow } from '@/lib/types/commonCode';

/* ============================ Props ============================ */
interface DetailTableProps {
  rowData: DetailCodeRow[];
  selectedMasterCodeId?: string | null;
  masterStatus?: 'Y' | 'N';
  onDelete: (row: DetailCodeRow) => void;
  onOrderChange?: (rows: DetailCodeRow[]) => void;
  onRowSelected?: (row: DetailCodeRow | null, api: GridApi) => void;
  onRowsChange: (rows: DetailCodeRow[]) => void;
}

/* ============================ Component ============================ */
/**
 * DetailTable
 * Displays and manages detail codes belonging to a selected master code.
 */
export default function DetailTable({
  rowData,
  selectedMasterCodeId,
  masterStatus,
  onDelete,
  onOrderChange,
  onRowSelected,
  onRowsChange,
}: DetailTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<DetailCodeRow>>(null);
  const isInactive = masterStatus === 'N';

  /* ============================ Column Definitions ============================ */
  const columnDefs = useMemo<ColDef<DetailCodeRow>[]>(
    () => [
      {
        headerName: t('Order'),
        width: 70,
        minWidth: 70,
        maxWidth: 70,
        rowDrag: !isInactive,
        editable: false,
        sortable: false,
        filter: false,
        resizable: false,
        pinned: 'left',
      },
      {
        colId: 'row_selected',
        headerName: '',
        type: 'singleRadioColumn',
        resizable: false,
      },
      {
        headerName: t('Order'),
        field: 'sortOrder',
        width: 80,
        hide: true,
      },
      {
        headerName: t(''),
        field: 'detailCodeId',
        width: 80,
        hide: true,
      },
      {
        headerName: t('Code ID'),
        field: 'newDetailCodeId',
        flex: 1,
        editable: !isInactive,
        required: true,
        cellEditorParams: {
          maxLength: 100,
        },
      },
      {
        headerName: t('Code Name'),
        field: 'detailCodeName',
        flex: 2,
        editable: !isInactive,
        resizable: false,
        required: true,
        cellEditorParams: {
          maxLength: 100,
        },
      },
      {
        headerName: t('Delete'),
        colId: 'actions',
        minWidth: 90,
        maxWidth: 90,
        pinned: 'right',
        type: 'deleteIcon',
        sortable: false,
        filter: false,
        resizable: false,
        editable: false,
        cellRendererParams: (params: any) => ({
          onDelete: () => {
            if (params.data) {
              onDelete(params.data);
            }
          },
        }),
      },
      {
        headerName: t('Master Code ID'),
        field: 'masterCodeId',
        hide: true,
      },
    ],
    [onDelete, t, isInactive],
  );

  /* ============================ Row Actions ============================ */
  /**
   * Add a new detail row for the selected master code.
   */
  const handleAddRow = () => {
    if (!selectedMasterCodeId) return;

    const id = `New_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const maxOrder =
      rowData.length > 0
        ? Math.max(...rowData.map((r) => r.sortOrder ?? 0))
        : 0;

    const newRow: DetailCodeRow = {
      id: '',
      masterCodeId: selectedMasterCodeId,
      detailCodeId: id,
      newDetailCodeId: '',
      detailCodeName: '',
      sortOrder: maxOrder + 1,
      _isNew: true,
      _isEdit: true,
    };

    const newRows = [...rowData, newRow];
    onRowsChange(newRows);

    requestAnimationFrame(() => {
      const api = gridRef.current?.api;
      if (!api) return;

      const rowIndex = newRows.length - 1;
      api.ensureIndexVisible(rowIndex, 'bottom');
      api.getDisplayedRowAtIndex(rowIndex)?.setSelected(true);
      api.setFocusedCell(rowIndex, 'newDetailCodeId');
      api.startEditingCell({
        rowIndex,
        colKey: 'newDetailCodeId',
      });
    });
  };

  const rowSelection = useMemo(() => {
    if (isInactive) return undefined;
    return { mode: 'singleRow' as const, checkboxes: false };
  }, [isInactive]);

  /* ============================ Drag & Drop ============================ */
  /**
   * Update sort order when row dragging ends.
   */
  const onRowDragEnd = (event: RowDragEndEvent) => {
    const reordered: DetailCodeRow[] = [];

    event.api.forEachNodeAfterFilterAndSort((node) => {
      if (node.data) reordered.push(node.data);
    });

    const updatedRows = reordered.map((row, index) => {
      const newOrder = index + 1;
      const orderChanged = row.sortOrder !== newOrder;

      return {
        ...row,
        sortOrder: newOrder,
        _isEdit: row._isNew ? row._isEdit : orderChanged ? true : row._isEdit,
      };
    });

    onOrderChange?.(updatedRows);
  };

  /* ============================ Render ============================ */
  return (
    <Box height="100%" display="flex" flexDirection="column" minHeight={0}>
      <GridHeader
        title={t('Detail Code')}
        count={rowData.length}
        onAdd={handleAddRow}
        disabled={!selectedMasterCodeId || masterStatus === 'N'}
      />
      <Divider />
      <AgGridReact<DetailCodeRow>
        ref={gridRef}
        {...defaultGridOptions}
        rowData={rowData}
        columnDefs={columnDefs}
        pagination={false}
        enableRowPinning={false}
        rowSelection={rowSelection}
        rowDragManaged
        suppressMoveWhenRowDragging
        onRowDragEnd={onRowDragEnd}
        getRowId={(p) => p.data.detailCodeId}
        onSelectionChanged={(event) => {
          event.api.refreshCells({
            columns: ['row_selected'],
            force: true,
          });
          const selected = event.api.getSelectedRows();
          onRowSelected?.(selected[0] ?? null, event.api);
        }}
        onCellValueChanged={(params) => {
          if (params.oldValue === params.newValue) return;

          const updatedRows = rowData.map((row) => {
            if (row.detailCodeId === params.data.detailCodeId) {
              return {
                ...row,
                ...params.data,
                _isEdit: row._isNew ? true : true,
              };
            }
            return row;
          });

          onRowsChange(updatedRows);
        }}
        noRowsOverlayComponent={CustomNoRowsOverlay}
        noRowsOverlayComponentParams={{
          message: t('Please Select a Master Code'),
        }}
      />
    </Box>
  );
}
