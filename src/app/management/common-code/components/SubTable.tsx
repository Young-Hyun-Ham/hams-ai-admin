'use client';

/* ============================ External Libraries ============================ */
import { useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Divider, IconButton } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import GridHeader from './GridHeader';
import { CustomNoRowsOverlay } from '../../../../components/grid/CustomNoRowsOverlay';

import type {
  CellClassParams,
  CellStyle,
  ColDef,
  RowDragEndEvent,
} from 'ag-grid-community';

/* ============================ Types & Config ============================ */
import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { SubDetailCodeRow } from '@/lib/types/commonCode';

/* ============================ Props ============================ */
interface SubTableProps {
  rowData: SubDetailCodeRow[];
  selectedMasterCodeId?: string | null;
  selectedDetailCodeId?: string | null;
  masterStatus?: 'Y' | 'N';
  onDelete: (row: SubDetailCodeRow) => void;
  onOrderChange?: (rows: SubDetailCodeRow[]) => void;
  onRowsChange: (rows: SubDetailCodeRow[]) => void;
}

/* ============================ Component ============================ */
/**
 * SubTable
 * Displays and manages sub-detail codes.
 */
export default function SubTable({
  rowData,
  selectedMasterCodeId,
  selectedDetailCodeId,
  masterStatus,
  onOrderChange,
  onDelete,
  onRowsChange,
}: SubTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<SubDetailCodeRow>>(null);
  const isInactive = masterStatus === 'N';

  /* ============================ Column Definitions ============================ */
  const columnDefs = useMemo<ColDef<SubDetailCodeRow>[]>(
    () => [
      {
        headerName: t('Order'),
        width: 70,
        minWidth: 70,
        maxWidth: 70,
        rowDrag: !isInactive,
        editable: false,
        pinned: 'left',
        suppressMenu: true,
        sortable: false,
        filter: false,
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
        field: 'subCodeId',
        width: 80,
        hide: true,
      },
      {
        headerName: t('Code ID'),
        field: 'newSubCodeId',
        flex: 1,
        editable: !isInactive,
        required: true,
        cellEditorParams: {
          maxLength: 50,
        },
      },
      {
        headerName: t('Code Name'),
        field: 'subCodeName',
        flex: 2,
        editable: !isInactive,
        resizable: false,
        required: true,
        cellEditorParams: {
          maxLength: 1000,
        },
      },
      {
        headerName: t('Delete'),
        colId: 'actions',
        minWidth: 90,
        maxWidth: 90,
        type: 'deleteIcon',
        pinned: 'right',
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
      { headerName: t('Master Code ID'), field: 'masterCodeId', hide: true },
      { headerName: t('Detail Code ID'), field: 'detailCodeId', hide: true },
    ],
    [onDelete, t, isInactive],
  );

  /* ============================ Handlers ============================ */
  const handleAddRow = () => {
    if (!selectedMasterCodeId || !selectedDetailCodeId) return;

    const id = `New_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const maxOrder = rowData.length
      ? Math.max(...rowData.map((r) => r.sortOrder ?? 0))
      : 0;

    const newRow: SubDetailCodeRow = {
      id: '',
      masterCodeId: selectedMasterCodeId,
      detailCodeId: selectedDetailCodeId,
      newSubCodeId: '',
      subCodeId: id,
      subCodeName: '',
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
      api.setFocusedCell(rowIndex, 'subCodeId');
      api.startEditingCell({ rowIndex, colKey: 'subCodeId' });
    });
  };

  /**
   * Update sort order after drag end.
   */
  const onRowDragEnd = (event: RowDragEndEvent) => {
    const reordered: SubDetailCodeRow[] = [];
    event.api.forEachNodeAfterFilterAndSort(
      (n) => n.data && reordered.push(n.data),
    );

    onOrderChange?.(
      reordered.map((row, index) => ({
        ...row,
        sortOrder: index + 1,
        _isEdit: row._isNew ? row._isEdit : row.sortOrder !== index + 1,
      })),
    );
  };

  /* ============================ Render ============================ */
  return (
    <Box height="100%" display="flex" flexDirection="column" minHeight={0}>
      <GridHeader
        title={t('Sub Detail Code')}
        count={rowData.length}
        onAdd={handleAddRow}
        disabled={
          !selectedMasterCodeId || !selectedDetailCodeId || masterStatus === 'N'
        }
      />
      <Divider />
      <AgGridReact<SubDetailCodeRow>
        ref={gridRef}
        {...defaultGridOptions}
        rowData={rowData}
        columnDefs={columnDefs}
        columnTypes={columnTypes as any}
        pagination={false}
        rowDragManaged
        suppressMoveWhenRowDragging
        onRowDragEnd={onRowDragEnd}
        getRowId={(p) => p.data.subCodeId}
        onCellValueChanged={(params) => {
          if (params.oldValue === params.newValue) return;

          const updatedRows = rowData.map((row) => {
            if (row.subCodeId === params.data.subCodeId) {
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
          message: t('Please Select a Detail Code'),
        }}
      />
    </Box>
  );
}
