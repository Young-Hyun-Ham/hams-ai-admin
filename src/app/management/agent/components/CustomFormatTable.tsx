'use client';

import React, { useMemo, useRef, useState, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import TemplateCellRenderer from './TemplateCellRenderer';
import FormatPickerEditor from './FormatPickerEditor';

import type { ColDef } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { CustomFormatGridRow } from '@/lib/types/agent';

interface CustomFormatTableProps {
  rowData: CustomFormatGridRow[];
  templateList: any[];
  onDeleteRow?: (row: CustomFormatGridRow) => void;
  onRowUpdate: (updatedRows: CustomFormatGridRow[]) => void;
}

function CustomFormatTable({
  rowData,
  templateList,
  onDeleteRow,
  onRowUpdate,
}: CustomFormatTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<CustomFormatGridRow>>(null);
  const onCellValueChanged = useCallback(
    (event: any) => {
      event.data._isEdit = true;

      const updatedRows: CustomFormatGridRow[] = [];
      event.api.forEachNode((node: any) => {
        updatedRows.push(node.data);
      });

      onRowUpdate([...updatedRows]);
    },
    [onRowUpdate],
  );
  const columnDefs = useMemo<ColDef<CustomFormatGridRow>[]>(
    () => [
      { headerName: t('ID'), field: 'temp_mapp_id', hide: true },
      { headerName: t('ID'), field: 'agt_trgt_tp_cd', hide: true },
      { headerName: t('End Point ID'), field: 'trgt_id', hide: true },
      { headerName: t('ID'), field: 'temp_id', hide: true },
      {
        headerName: t('End Point'),
        field: 'api_endpt_addrs',
        width: 588,
        editable: false,
      },
      {
        headerName: t('Custom Format'),
        field: 'temp_id',
        flex: 1,
        minWidth: 300,
        editable: true,
        context: { required: true },
        singleClickEdit: true,
        cellEditor: FormatPickerEditor,
        cellEditorPopup: true,
        cellEditorPopupPosition: 'under',
        cellRenderer: TemplateCellRenderer,
        cellEditorParams: {
          templateList: templateList,
        },
      },
      {
        headerName: t('Delete'),
        type: 'deleteIcon',
        width: 64,
        sortable: false,
        filter: false,
        resizable: false,
        cellRendererParams: {
          onDelete: (data: CustomFormatGridRow) => onDeleteRow?.(data),
        },
      },
    ],
    [t, onDeleteRow, templateList],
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
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Box px={1.5} py={1}>
        <Typography fontWeight={600} variant="subtitle1">
          {t('Custom List')}
          <Typography
            component="span"
            fontWeight={500}
            fontSize={14}
            color="primary"
            ml={0.5}
          >
            ({rowData.length})
          </Typography>
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          width: '100%',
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
        <AgGridReact<CustomFormatGridRow>
          ref={gridRef}
          {...defaultGridOptions}
          context={gridContext}
          rowData={rowData}
          popupParent={document.getElementById('my-modal-container')}
          stopEditingWhenCellsLoseFocus={true}
          columnDefs={columnDefs}
          pagination={false}
          onCellValueChanged={onCellValueChanged}
          noRowsOverlayComponentParams={{
            message: t('Please add API'),
          }}
        />
      </Box>
    </Box>
  );
}

export default React.memo(CustomFormatTable);
