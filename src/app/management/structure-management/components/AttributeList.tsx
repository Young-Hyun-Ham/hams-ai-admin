'use client';

// --- Core & Third Party Imports ---
import { useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';
import {
  CellStyle,
  ColDef,
  EditableCallbackParams,
  ValueSetterParams,
} from 'ag-grid-community';

// --- UI Library Imports ---
import { Box, Button, Divider, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

// --- Local Components & Hooks ---
import { CellValueChangedEvent } from 'ag-grid-community';

import useAlert from '@/lib/hooks/useAlert';

// --- State Management & Types ---
import { structureStore } from '@/lib/store/structureStore';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { Attribute } from '@/lib/types/structure';

type AttributeListProps = {
  isLoading: boolean;
  onDelete: (structure_id: string, attr_seq: string) => void;
};

/**
 * AttributeList Component
 * Displays a data grid for managing structure attributes.
 * Handles adding, editing, and deleting attributes.
 */
export function AttributeList({ isLoading, onDelete }: AttributeListProps) {
  // --- Hooks & State ---
  const {
    attributes,
    uiComponentOptions,
    addAttribute,
    updateAttribute,
    deleteAttribute,
  } = structureStore();

  const { t } = useTranslation();
  const { showConfirm } = useAlert();
  const gridRef = useRef<AgGridReact<Attribute>>(null);
  const isLimitReached = attributes.length >= 10;

  // --- Event Handlers ---

  // Handles row deletion with confirmation
  const handleDeleteAttribute = useCallback(
    async (attributeItem: Attribute) => {
      if (attributeItem.crudStatus === 'I') {
        deleteAttribute(attributeItem.id);
        return;
      }
      const confirmed = await showConfirm(
        t('Delete Attribute List'),
        t('Are you sure you want to delete this Attribute List?'),
      );
      if (!confirmed) return;

      const params = attributeItem.id.split('_');
      const structure_id = params[0];
      const attr_seq = params[1];
      onDelete(structure_id, attr_seq);
    },
    [deleteAttribute, onDelete, showConfirm, t],
  );

  // Determines if a cell is editable based on row status
  const isCellEditable = useCallback(
    (params: EditableCallbackParams<Attribute>) => {
      const { data, colDef } = params;
      if (!data) return false;

      // If status is 'N' (Inactive), only the status field itself is editable
      if (data.status === 'N') {
        return colDef.field === 'status';
      }
      return true;
    },
    [],
  );

  const handleProcessRowUpdate = useCallback(
    (newRow: Attribute, oldRow: Attribute) => {
      const id = newRow.id;

      for (const key in newRow) {
        const attrKey = key as keyof Attribute;
        if (newRow[attrKey] !== oldRow[attrKey] && attrKey !== 'crudStatus') {
          const fieldKey = attrKey as keyof Attribute['originalData'];
          updateAttribute(id, fieldKey, newRow[attrKey]);
        }
      }

      return newRow;
    },
    [updateAttribute],
  );

  const onCellValueChanged = useCallback(
    (event: CellValueChangedEvent<Attribute>) => {
      const newRow = event.data;
      const field = event.colDef.field as keyof Attribute;

      const oldRow = {
        ...newRow,
        [field]: event.oldValue,
      };

      handleProcessRowUpdate(newRow, oldRow);

      if (field === 'status') {
        gridRef.current?.api.refreshCells({
          rowNodes: [event.node],
          columns: ['required'],
          force: true,
        });
      }
    },
    [handleProcessRowUpdate],
  );

  // --- Grid Configuration ---

  const columnDefs = useMemo<ColDef<Attribute>[]>(
    () => [
      {
        field: 'labelName',
        headerName: t('Label Name'),
        required: true,
        minWidth: 50,
        flex: 1.2,
        sortable: true,
        editable: isCellEditable,
        cellEditorParams: {
          maxLength: 100,
        },
      },
      {
        field: 'uiComponentNm',
        headerName: t('UI Component'),
        minWidth: 150,
        flex: 1.2,
        sortable: true,
        required: true,
        editable: isCellEditable,
        type: 'selectColumn',

        cellEditorParams: (params: any) => {
          if (!params.data) return null;

          return {
            options: uiComponentOptions,
          };
        },

        cellRendererParams: () => ({
          options: uiComponentOptions,
        }),
        valueSetter: (params: ValueSetterParams<Attribute>) => {
          const newLabel = params.newValue;
          const rowId = params.data.id;

          const selectedOption = uiComponentOptions.find(
            (opt) => opt.value === newLabel,
          );

          if (selectedOption) {
            // 1. Update Grid Data (Visual)
            params.data.uiComponentNm = selectedOption.label;
            params.data.uiComponentCd = selectedOption.value;

            // 2. Update Store (State/Backend)
            updateAttribute(rowId, 'uiComponentNm', selectedOption.label);
            updateAttribute(rowId, 'uiComponentCd', selectedOption.value);

            return true;
          }
          return false;
        },
      },
      {
        field: 'required',
        headerName: t('Required'),
        minWidth: 100,
        flex: 0.3,
        sortable: true,
        editable: isCellEditable,
        cellRendererParams: (params: any) => ({
          disabled: params.data?.status === 'N',
        }),
      },

      {
        field: 'columnName',
        headerName: t('Column Name'),
        minWidth: 200,
        flex: 1,
        sortable: true,
      },
      {
        field: 'status',
        headerName: t('Status'),
        minWidth: 100,
        flex: 0.4,
        sortable: true,
        editable: isCellEditable,
        type: 'actionStatus',
      },
      {
        headerName: t('Delete'),
        type: 'deleteIcon',
        minWidth: 80,
        width: 80,
        cellRendererParams: {
          onDelete: (data: Attribute) => handleDeleteAttribute(data),
        },
      },
    ],
    [
      t,
      isCellEditable,
      handleDeleteAttribute,
      uiComponentOptions,
      updateAttribute,
    ],
  );

  return (
    <Box height="100%" display="flex" flexDirection="column">
      {/* Header Section */}
      <Box
        px={1.5}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Attribute List')}
          <Box component="span">({attributes.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          disabled={isLoading || isLimitReached}
          sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
          onClick={addAttribute}
        >
          {t('ADD ATTRIBUTE')}
        </Button>
      </Box>
      <Divider />

      {/* Data Grid Section */}
      <AgGridReact<Attribute>
        ref={gridRef}
        {...defaultGridOptions}
        rowData={attributes}
        columnDefs={columnDefs}
        pagination={false}
        rowSelection="single"
        stopEditingWhenCellsLoseFocus={true}
        noRowsOverlayComponentParams={{
          message: t('Please choose a Structure'),
        }}
        onCellValueChanged={onCellValueChanged}
        getRowId={(params) => params.data.id}
        onSelectionChanged={(e) => {
          gridRef.current?.api.refreshCells({
            columns: ['required'],
            force: true,
          });
        }}
      />
    </Box>
  );
}
