'use client';

/* ============================ React & Libraries ============================ */
import { useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box, Button, Typography, IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

/* ============================ Icons ============================ */
import AddIcon from '@mui/icons-material/Add';
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';

/* ============================ Grid & Theme ============================ */
import TemplateCellRenderer from './TemplateCellRenderer';

import type { AgentGridRow } from '@/lib/types/agent';
import type { CellStyle, ColDef, ICellRendererParams } from 'ag-grid-community';

import { defaultGridOptions, columnTypes } from '@/lib/grid/defaultGridOptions';
import { COLORS } from '@/lib/theme';

/* ============================ Types ============================ */

/* ============================ Internal Components ============================ */

/* ============================ Props ============================ */
interface Props {
  rowData: AgentGridRow[];
  agentNameOptions: { value: string; label: string }[];
  onOpenTemplate: (row: AgentGridRow) => void;
  onOpenCustomFormat: (row: AgentGridRow) => void;
  onDeleteRow?: (row: AgentGridRow) => void;
  onRowsChange: (rows: AgentGridRow[]) => void;
  onDeleteAllCustom: () => void;
}

/* ============================ Styles ============================ */
const readonlyCellStyle = (): CellStyle => ({
  backgroundColor: '#DDE4EA',
  color: '#999',
  opacity: 0.9,
  cursor: 'not-allowed',
});

interface CustomFormatParams extends ICellRendererParams<AgentGridRow> {
  onOpenCustomFormat: (row: AgentGridRow) => void;
}
/* ============================================================================
 * CustomFormatActionRenderer
 * Cell renderer for managing custom formats (API only)
 * ============================================================================ */
function CustomFormatActionRenderer(params: CustomFormatParams) {
  const { data, onOpenCustomFormat } = params;
  const isEditable = data?.agentName === 'API';

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEditable) return;
    onOpenCustomFormat(data);
  };

  return (
    <IconButton
      size="small"
      onClick={handleClick}
      disabled={!isEditable}
      sx={{
        width: '100%',
        height: '100%',
        borderRadius: 1,
        '&:hover': {
          backgroundColor: isEditable ? 'action.hover' : 'transparent',
        },
      }}
    >
      <PlaylistAddIcon
        fontSize="medium"
        color={isEditable ? 'action' : 'disabled'}
      />
    </IconButton>
  );
}

/* ============================================================================
 * AgentTable
 * Grid component for managing agent-template mappings
 * ============================================================================ */
export default function AgentTable({
  rowData,
  agentNameOptions,
  onOpenTemplate,
  onOpenCustomFormat,
  onDeleteRow,
  onRowsChange,
  onDeleteAllCustom,
}: Props) {
  const gridRef = useRef<AgGridReact<AgentGridRow>>(null);
  const { t } = useTranslation();

  /* ============================
   * Permission helpers
   * ============================ */
  const isEditableByAgent = (params: any) => params.data?.agentName === 'API';

  /* ============================
   * Column definitions
   * ============================ */
  const columnDefs = useMemo<ColDef<AgentGridRow>[]>(
    () => [
      {
        headerName: t('Agent Name'),
        field: 'agentName',
        flex: 1,
        editable: true,
        type: 'selectColumn',
        singleClickEdit: true,
        context: { required: true },
        cellEditorParams: (params: any) => {
          const currentValue = params.data?.agentName;
          const usedAgentNames = rowData
            .filter((row) => row !== params.data)
            .map((row) => row.agentName)
            .filter(Boolean);

          const availableOptions = agentNameOptions.filter(
            (o) =>
              !usedAgentNames.includes(o.value) || o.value === currentValue,
          );

          return {
            options: availableOptions,
          };
        },
        cellRendererParams: () => ({
          options: agentNameOptions,
        }),
        valueFormatter: (params) => {
          const option = agentNameOptions.find((o) => o.value === params.value);
          return option?.label ?? params.value;
        },
        onCellValueChanged: (params) => {
          const newAgent = params.newValue;
          const row = params.data;
          if (!newAgent) return;

          row.customFormatCount =
            newAgent === 'API' ? row.customFormatCount : 0;
          if (params.oldValue === 'API' && newAgent !== 'API') {
            onDeleteAllCustom();
          }
          params.api.applyTransaction({ update: [row] });
          onRowsChange([...rowData]);
        },
      },
      {
        headerName: t('Description'),
        field: 'description',
        flex: 2,
        editable: true,
        cellEditorParams: {
          maxLength: 255,
        },
      },
      {
        headerName: t('Default Template'),
        field: 'temp_id',
        flex: 1,
        context: { required: true },
        editable: false,
        cellRenderer: TemplateCellRenderer,
        cellRendererParams: {
          onOpenTemplate: (row: AgentGridRow) => {
            onOpenTemplate(row);
          },
        },
      },
      {
        headerName: t('Custom Format'),
        field: 'customFormatCount',
        type: 'numberColumn',
        flex: 0.3,
        minWidth: 140,
        resizable: false,
        filter: false,
        cellStyle: readonlyCellStyle,
      },
      {
        colId: 'customFormatAction',
        headerName: '',
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        sortable: false,
        filter: false,
        resizable: false,
        cellRenderer: CustomFormatActionRenderer,
        cellRendererParams: {
          onOpenCustomFormat,
        },
        cellStyle: (params) =>
          isEditableByAgent(params) ? undefined : readonlyCellStyle(),
      },
      {
        headerName: '',
        type: 'deleteIcon',
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        cellRendererParams: {
          onDelete: (data: AgentGridRow) => onDeleteRow?.(data),
        },
      },
      {
        headerName: '',
        field: 'id',
        hide: true,
      },
    ],
    [agentNameOptions, onDeleteRow, onOpenTemplate, rowData, t],
  );

  /* ============================
   * Add new agent row
   * ============================ */
  const handleAddAgentRow = () => {
    const newRow: AgentGridRow = {
      id: '',
      agentName: '',
      description: '',
      temp_id: '',
      customFormatCount: 0,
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
      api.setFocusedCell(rowIndex, 'agentName');
      api.startEditingCell({ rowIndex, colKey: 'agentName' });
    });
  };

  /* ============================ Grid Context ============================ */
  const gridContext = useMemo(
    () => ({
      t,
      highlightReadOnly: false,
    }),
    [t],
  );

  /* ============================ Render ============================ */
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
          {t('Agents')}
          <Box component="span">({rowData.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddAgentRow}
        >
          {t('ADD AGENT')}
        </Button>
      </Box>

      <Box flex={1}>
        <AgGridReact<AgentGridRow>
          ref={gridRef}
          {...defaultGridOptions}
          context={gridContext}
          columnDefs={columnDefs}
          columnTypes={columnTypes as any}
          stopEditingWhenCellsLoseFocus={true}
          rowData={rowData}
          pagination={false}
        />
      </Box>
    </Box>
  );
}
