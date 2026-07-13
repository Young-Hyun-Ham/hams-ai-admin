'use client';

/* ============================ External Libraries ============================ */
import { useEffect, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import GridHeader from './GridHeader';
import ActionMenuCellRenderer from './ActionMenuCellRenderer';
import { CustomNoRowsOverlay } from '../../../../components/grid/CustomNoRowsOverlay';

import type { ColDef, CellStyle, GridApi } from 'ag-grid-community';

import ActiveEditor from '@/components/grid/StatusEditor';
import ActiveBadgeRenderer from '@/components/grid/StatusBadgeRenderer';

/* ============================ Types & Config ============================ */
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { MasterCodeRow } from '@/lib/types/commonCode';

/* ============================ Props ============================ */
interface MasterTableProps {
  rowData: MasterCodeRow[];
  onDelete: (row: MasterCodeRow) => void;
  onRowSelected?: (row: MasterCodeRow | null, api: GridApi) => void;
  onRowsChange: (rows: MasterCodeRow[]) => void;
}

/* ============================ Component ============================ */
/**
 * MasterTable
 * Displays and manages master code records.
 */
export default function MasterTable({
  rowData,
  onDelete,
  onRowSelected,
  onRowsChange,
}: MasterTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<MasterCodeRow>>(null);

  /* ============================ Column Definitions ============================ */
  const columnDefs = useMemo<ColDef<MasterCodeRow>[]>(
    () => [
      {
        colId: 'row_selected',
        headerName: '',
        type: 'singleRadioColumn',
        resizable: false,
        editable: true,
      },
      {
        headerName: t('Code ID'),
        field: 'masterCodeId',
        width: 100,
      },
      {
        headerName: t('Code Name'),
        field: 'masterCodeName',
        width: 200,
        editable: true,
        required: true,
        cellEditorParams: {
          maxLength: 100,
        },
      },
      {
        headerName: t('Description'),
        field: 'description',
        flex: 1,
        editable: true,
        required: true,
        cellEditorParams: {
          maxLength: 1000,
        },
      },
      {
        headerName: t('Creation Date'),
        field: 'createdDate',
        type: 'dateColumn',
        flex: 0.5,
        width: 120,
        filter: false,
        valueFormatter: (p) => (p.value ? p.value.split('T')[0] : ''),
      },
      {
        headerName: t('Status'),
        field: 'status',
        width: 120,
        editable: true,
        cellRenderer: ActiveBadgeRenderer,
        cellEditor: ActiveEditor,
        cellEditorPopup: true,
        resizable: false,
        cellStyle: {
          padding: 0,
          borderRight: '1px solid #E9ECEF',
        } as CellStyle,
      },
      {
        headerName: '',
        colId: 'actions',
        width: 30,
        minWidth: 30,
        pinned: 'right',
        sortable: false,
        filter: false,
        resizable: false,
        lockPosition: true,
        editable: false,
        cellRenderer: ActionMenuCellRenderer,
        cellRendererParams: { onDelete },
        cellStyle: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
      },
    ],
    [onDelete, t],
  );

  /* ============================ Handlers ============================ */
  const handleAddRow = () => {
    const id = `New_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const newRow: MasterCodeRow = {
      id,
      masterCodeId: id,
      masterCodeName: '',
      description: '',
      createdDate: '',
      status: 'Y',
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
      api.setFocusedCell(rowIndex, 'masterCodeName');
      api.startEditingCell({ rowIndex, colKey: 'masterCodeName' });
    });
  };

  /* ============================ Effects ============================ */
  useEffect(() => {
    const api = gridRef.current?.api;
    if (!api || !rowData?.length || api.getSelectedRows().length) return;

    requestAnimationFrame(() => {
      api.ensureIndexVisible(0);
      api.getDisplayedRowAtIndex(0)?.setSelected(true);
    });
  }, [rowData]);

  /* ============================ Render ============================ */
  return (
    <Box height="100%" display="flex" flexDirection="column">
      <GridHeader
        title={t('Master Code')}
        count={rowData.length}
        onAdd={handleAddRow}
      />
      <Divider />
      <AgGridReact<MasterCodeRow>
        ref={gridRef}
        {...defaultGridOptions}
        rowData={rowData}
        columnDefs={columnDefs}
        pagination={false}
        onSelectionChanged={(e) => {
          e.api.refreshCells({ columns: ['row_selected'], force: true });
          onRowSelected?.(e.api.getSelectedRows()[0] ?? null, e.api);
        }}
        onCellValueChanged={(params) => {
          if (params.oldValue === params.newValue) return;

          const updatedRows = rowData.map((row) => {
            if (row.masterCodeId === params.data.masterCodeId) {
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
        getRowId={(p) => p.data.masterCodeId}
        noRowsOverlayComponent={CustomNoRowsOverlay}
        noRowsOverlayComponentParams={{
          message: t('Please Add a Master Code'),
        }}
      />
    </Box>
  );
}
