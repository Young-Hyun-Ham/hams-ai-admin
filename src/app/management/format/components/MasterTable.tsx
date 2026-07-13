'use client';

/* ============================ React & i18n ============================ */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* ============================ AG Grid ============================ */
import {
  ColDef,
  GridApi,
  GridOptions,
  ICellRendererParams,
  ValueFormatterParams,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';

/* ============================ MUI ============================ */
import { Box, Button, Typography, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

/* ============================ Internal Components ============================ */
import { ActiveChip } from '@/components/grid/StatusChip';
import useAlert from '@/lib/hooks/useAlert';

/* ============================ Grid Config ============================ */
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

/* ============================ Types ============================ */
import { FormatRes } from '@/lib/types/format';
import { Option } from '@/lib/types/chunk';

/* ============================ Props ============================ */
interface MasterTableProps {
  rowData: FormatRes[];
  mainTypeOptions: Option[];
  subTypeMap: Record<string, Option[]>;
  onRowSelected: (format: FormatRes | null, api: GridApi) => void;
  onRowDelete: (format: FormatRes) => void;
  onRowsChange: (rows: FormatRes[]) => void;
  gridRef: React.RefObject<AgGridReact<FormatRes> | null>;
}

/* ============================ Component ============================ */
/**
 * MasterTable
 * Displays the master list of formats with selection and inline editing support.
 */
export default function MasterTable({
  rowData,
  onRowSelected,
  onRowDelete,
  onRowsChange,
  mainTypeOptions,
  subTypeMap,
  gridRef,
}: MasterTableProps) {
  const { t } = useTranslation();
  const { showAlert } = useAlert();
  /* ============================ Label Maps ============================ */
  const mainTypeLabelMap = useMemo(
    () =>
      Object.fromEntries(mainTypeOptions.map((opt) => [opt.value, opt.label])),
    [mainTypeOptions],
  );

  const subTypeLabelMap = useMemo(() => {
    const entries = Object.values(subTypeMap).flat();
    return Object.fromEntries(entries.map((opt) => [opt.value, opt.label]));
  }, [subTypeMap]);

  /* ============================ Column Definitions ============================ */
  const columnDefs = useMemo<ColDef<FormatRes>[]>(
    () => [
      {
        colId: 'row_selected',
        headerName: '',
        type: 'singleRadioColumn',
        lockPosition: true,
      },
      {
        field: 'temp_tp_cd',
        headerName: t('Main Type'),
        minWidth: 50,
        flex: 1,
        sortable: true,
        valueFormatter: (params) =>
          mainTypeLabelMap[params.value] ?? params.value,
      },
      {
        field: 'temp_tp_dtl_cd',
        headerName: t('Sub Type'),
        minWidth: 50,
        flex: 1,
        sortable: true,
        valueFormatter: (params) =>
          subTypeLabelMap[params.value] ?? params.value,
      },
      {
        field: 'temp_nm',
        headerName: t('Format Name'),
        minWidth: 200,
        flex: 1,
        sortable: true,
      },
      {
        field: 'temp_des',
        headerName: t('Description'),
        minWidth: 200,
        flex: 1,
        sortable: true,
      },
      {
        field: 'use_yn',
        headerName: t('Status'),
        minWidth: 80,
        flex: 1,
        sortable: true,
        cellRenderer: (params: ICellRendererParams) => (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <ActiveChip active={params.value} />
          </Box>
        ),
      },
      {
        field: 'lcl_upd_dt',
        headerName: t('Last Modified'),
        type: 'dateColumn',
        minWidth: 150,
        flex: 1,
        sortable: true,
        editable: false,
      },
      {
        headerName: t('Delete'),
        type: 'deleteIcon',
        minWidth: 80,
        width: 80,
        cellRendererParams: {
          onDelete: (data: FormatRes) => onRowDelete(data),
        },
      },
    ],
    [t, onRowDelete, mainTypeLabelMap, subTypeLabelMap],
  );

  /* ============================ Grid Context ============================ */
  const gridContext = useMemo(
    () => ({
      t,
      highlightReadOnly: false,
    }),
    [t],
  );

  /* ============================ Grid Options ============================ */
  const gridOptions: GridOptions<FormatRes> = useMemo(
    () => ({
      ...defaultGridOptions,
      columnDefs,
      rowData,
      pagination: false,
      getRowId: (params) => params.data.temp_id,
      animateRows: true,
      noRowsOverlayComponentParams: {
        message: t('No formats found. Click "Add Format" to create one.'),
      },
    }),
    [columnDefs, rowData, t],
  );

  /* ============================ Handlers ============================ */
  const handleAddRow = () => {
    const api = gridRef.current?.api;
    if (!api) return;

    const hasNewRow = rowData.some((row) => row._isNew);

    if (hasNewRow) {
      showAlert(
        'warning',
        t('Unsaved Data'),
        t('Please save the current new format before adding another one.'),
      );
      return;
    }

    const id = `New_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const newRow: FormatRes = {
      temp_id: id,
      temp_tp_cd: '',
      temp_tp_dtl_cd: '',
      temp_nm: '',
      temp_des: '',
      use_yn: 'Y',
      lcl_upd_dt: '',
      _isNew: true,
      _isEdit: false,
    };

    const newRows = [...rowData, newRow];
    onRowsChange(newRows);

    requestAnimationFrame(() => {
      const api = gridRef.current?.api;
      if (!api) return;

      const rowIndex = newRows.length - 1;
      api.ensureIndexVisible(rowIndex, 'bottom');
      api.getDisplayedRowAtIndex(rowIndex)?.setSelected(true);
      api.setFocusedCell(rowIndex, 'temp_tp_cd');
      api.startEditingCell({ rowIndex, colKey: 'temp_tp_cd' });
    });
  };

  /* ============================ Render ============================ */
  return (
    <Box height="100%" display="flex" flexDirection="column">
      {/* Header */}
      <Box
        px={1.5}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Formats')}
          <Box component="span">({rowData.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
          onClick={handleAddRow}
        >
          {t('ADD FORMAT')}
        </Button>
      </Box>

      {/* Grid */}
      <Divider />
      <AgGridReact<FormatRes>
        ref={gridRef}
        {...gridOptions}
        context={gridContext}
        onSelectionChanged={(e) => {
          e.api.refreshCells({ columns: ['row_selected'], force: true });
          onRowSelected(e.api.getSelectedRows()[0] ?? null, e.api);
        }}
        onCellValueChanged={(params) => {
          if (params.oldValue === params.newValue) return;

          const updatedRows = rowData.map((row) =>
            row.temp_id === params.data.temp_id
              ? {
                  ...row,
                  ...params.data,
                  _isEdit: row._isNew ? false : true,
                }
              : row,
          );

          onRowsChange(updatedRows);
        }}
      />
    </Box>
  );
}
