'use client';

import React, { useMemo, useCallback, useRef, forwardRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ICellRendererParams,
  SelectionChangedEvent,
  CellValueChangedEvent,
  ValueFormatterParams,
} from 'ag-grid-community';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import { useTranslation } from 'react-i18next';
import { lighten } from '@mui/system';
import { ICellEditorParams } from 'ag-grid-community';

import type { Theme } from '@mui/material/styles';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { GridPagination } from '@/components/GridPagination/GridPagination';
import { DataItemRes } from '@/lib/types/data';
import { Option } from '@/lib/types/chunk';
import { CommonUdcOutput } from '@/lib/types/commonCode';
import PaperAgGrid from '@/components/grid/PaperAgGrid';
import AgGridCellRender from '@/components/grid/AgGridCellRender';
import SelectBoxCellRenderer from '@/components/grid/SelectBoxCellRenderer';

/* ============================ Types ============================ */

export type DynamicColumn = {
  id: string;
  name: string;
  required: string;
  ui_compo_cd?: string;
};

export type ProgramOption = {
  value: string;
  label: string;
};

export type ProgramInfo = {
  pgm_nm: string;
  strm_cd: string;
  mod_cd: string;
  pgm_tcd: string;
};

interface DataTableProps {
  rowData: DataItemRes[];
  dynamicColLst: DynamicColumn[];
  totalCount: number;
  pagination: {
    page: number;
    pageSize: number;
  };
  programOptions: ProgramOption[];
  programInfoMap: Record<string, ProgramInfo>;
  onPaginationChange: (page: number, pageSize: number) => void;
  onRowSelected: (rowId: string | null) => void;
  onDelete: (row: DataItemRes) => void;
  onAddKey: () => void;
  onCellValueChanged?: (event: CellValueChangedEvent) => void;
  gridRef: React.RefObject<AgGridReact<DataItemRes> | null>;
  streamOptions: Option[];
  moduleOptionsMap: Option[];
}

/* ============================ Component ============================ */

export default function DataTable({
  rowData,
  dynamicColLst,
  totalCount,
  pagination,
  programOptions,
  programInfoMap,
  onPaginationChange,
  onRowSelected,
  onDelete,
  onAddKey,
  onCellValueChanged,
  gridRef,
  streamOptions,
  moduleOptionsMap,
}: DataTableProps) {
  const { t } = useTranslation();
  const lastSelectedIdRef = useRef<string | null>(null);

  /* ============================ Dynamic Columns ============================ */
  const dynamicCols: ColDef[] = useMemo(() => {
    if (!dynamicColLst?.length) return [];

    return dynamicColLst.map((col) => {
      const isDateColumn = col.ui_compo_cd === 'DAT';

      return {
        field: col.id,
        headerName: col.name,
        width: 180,
        suppressMenu: true,
        context: { required: col.required === 'Y' },
        editable: true,
        singleClickEdit: true,

        ...(isDateColumn && {
          cellEditor: 'agDateCellEditor',
          cellDataType: 'date',

          valueFormatter: (params: ValueFormatterParams) => {
            if (!params.value) return '';

            let date: Date | null = null;

            if (params.value instanceof Date) {
              date = params.value;
            } else if (typeof params.value === 'string') {
              date = new Date(params.value);
            }

            if (date && !isNaN(date.getTime())) {
              return date.toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
              });
            }

            return '';
          },
        }),
      };
    });
  }, [dynamicColLst]);

  const streamLabelMap = useMemo(
    () => Object.fromEntries(streamOptions.map((o) => [o.value, o.label])),
    [streamOptions],
  );

  const moduleLabelMap = useMemo(
    () => Object.fromEntries(moduleOptionsMap.map((o) => [o.value, o.label])),
    [streamOptions],
  );

  const isFewColumns = dynamicColLst.length < 3;

  /* ============================ Column Definitions ============================ */
  const columnDefs = useMemo<ColDef[]>(() => {
    const fixedCols: ColDef[] = [
      {
        colId: 'row_selected',
        headerName: '',
        type: 'singleRadioColumn',
        lockPosition: true,
      },
      {
        field: 'strm_cd',
        headerName: t('Stream'),
        flex: isFewColumns ? 1 : undefined,
        width: isFewColumns ? undefined : 150,
        minWidth: 150,
        valueFormatter: (params) =>
          streamLabelMap[params.value] ?? params.value,
      },
      {
        field: 'mod_cd',
        headerName: t('Module'),
        flex: isFewColumns ? 1 : undefined,
        width: isFewColumns ? undefined : 150,
        minWidth: 150,
        valueFormatter: (params) =>
          moduleLabelMap[params.value] ?? params.value,
      },
      {
        field: 'pgm_nm_display',
        headerName: t('Page Title'),
        flex: isFewColumns ? 2 : undefined,
        width: isFewColumns ? undefined : 250,
        minWidth: 250,
        cellRenderer: (params: ICellRendererParams) => {
          const row = params.data;
          const info = programInfoMap[row.pgm_id];
          if (!info) return params.value ?? '';

          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1,
                overflow: 'hidden',
              }}
            >
              {info.pgm_tcd && (
                <Chip
                  label={info.pgm_tcd}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    minWidth: 70,
                    bgcolor: (t: Theme) => lighten(t.palette.info.light, 0.35),
                    color: (t: Theme) =>
                      t.palette.getContrastText(t.palette.info.light),
                    height: 24,
                    fontSize: '0.75rem',
                  }}
                />
              )}
              <Typography variant="body2" noWrap>
                {info.pgm_nm}
              </Typography>
            </Box>
          );
        },
      },
      {
        field: 'pgm_id',
        headerName: t('Program Number'),
        //type: 'selectColumn',
        width: 180,
        context: { required: true },
        editable: true,
        cellEditor: PaperAgGrid,
        cellEditorPopup: true,
        cellRenderer: SelectBoxCellRenderer,
        cellEditorParams: (params: any) => ({
          bizType: 'udcKeyCombo',
          bizKey: 'pgm_id',
          is_display_chip: false,
          handleSelect: ({
            item,
            props,
          }: {
            item: CommonUdcOutput;
            props: ICellEditorParams;
          }) => {
            props.node?.setDataValue('pgm_id', item.value01);
            props.api?.stopEditing(true);
          },
        }),
        valueFormatter: (params) => {
          const displayValue = params.value ?? params.data?.pgmId;
          if (!displayValue) return '';
          return typeof displayValue === 'object'
            ? displayValue.label
            : displayValue;
        },
      },
    ];

    const infoCol: ColDef = {
      field: 'struc_enty_id',
      headerName: t('Message ID'),
      width: 180,
      minWidth: 180,
      editable: false,
      singleClickEdit: true,
      context: { required: true },
    };

    const deleteCol: ColDef = {
      headerName: t('Delete'),
      field: 'actions',
      type: 'deleteIcon',
      minWidth: 80,
      pinned: 'right',
      sortable: false,
      filter: false,
      cellRendererParams: {
        onDelete: (params: any) => onDelete(params),
      },
    };

    return [...fixedCols, ...dynamicCols, infoCol, deleteCol];
  }, [t, dynamicCols, programOptions, programInfoMap, onDelete, isFewColumns]);

  /* ============================ Handlers ============================ */

  const getRowId = useCallback((params: any) => params.data.id, []);

  const onSelectionChanged = useCallback(
    (event: SelectionChangedEvent) => {
      event.api.refreshCells({
        columns: ['row_selected'],
        force: true,
      });
      const node = event.api.getSelectedNodes()[0];
      if (!node) {
        lastSelectedIdRef.current = null;
        onRowSelected(null);
        return;
      }

      if (lastSelectedIdRef.current === node.data.id) return;

      lastSelectedIdRef.current = node.data.id;
      onRowSelected(node.data.id);
    },
    [onRowSelected],
  );

  /* ============================ Render ============================ */
  return (
    <Box height="100%" display="flex" flexDirection="column">
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Data List')}
          <Box component="span">({totalCount})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          onClick={onAddKey}
        >
          {t('ADD DATA')}
        </Button>
      </Box>

      <Divider />

      <AgGridReact<DataItemRes>
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        getRowId={getRowId}
        {...defaultGridOptions}
        pagination={false}
        animateRows
        onSelectionChanged={onSelectionChanged}
        onCellValueChanged={onCellValueChanged}
        stopEditingWhenCellsLoseFocus={true}
        noRowsOverlayComponentParams={{
          message: t('Please set the Search Filter'),
        }}
      />

      <GridPagination
        currentPage={pagination.page}
        totalCount={totalCount}
        pageSize={pagination.pageSize}
        pageSizeOptions={[15, 50, 100, 200, 500]}
        onPaginationChange={onPaginationChange}
      />
    </Box>
  );
}
