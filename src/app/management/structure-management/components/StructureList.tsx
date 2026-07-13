'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Typography, Box, Button, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { AgGridReact } from 'ag-grid-react';
import {
  CellStyle,
  ColDef,
  GridOptions,
  RowClassParams,
  themeQuartz,
  ValueSetterParams,
} from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

import ActionMenuCellRenderer from '../../common-code/components/ActionMenuCellRenderer';

import { structureStore } from '@/lib/store/structureStore';
import { Structure } from '@/lib/types/structure';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import useAlert from '@/lib/hooks/useAlert';

type StructureListProps = {
  isLoading: boolean;
};

export function StructureList({ isLoading }: StructureListProps) {
  const gridRef = useRef<AgGridReact<Structure>>(null);

  const {
    structures,
    attributes,
    selectedStructureId,
    typeOptions,
    selectStructure,
    deleteStructure,
    addStructure,
    updateStructure,
    deleteAttribute,
  } = structureStore();
  const { showConfirm } = useAlert();
  const { t } = useTranslation();

  const [structureItem, setStructureItem] = useState<Structure | null>(null);
  const isDetailDirtyRef = useRef(false);
  const attributesRef = useRef(attributes);

  useEffect(() => {
    attributesRef.current = attributes;
    isDetailDirtyRef.current = attributes.some((a) => a.crudStatus !== 'O');
  }, [attributes]);

  /* ================= handlers ================= */

  const getUsedTypeCodes = useCallback(
    () => structures.map((s) => s.typeCd),
    [structures],
  );

  const handleSelectStructure = useCallback(
    async (id: string) => {
      // if (id === selectedStructureId) return;
      if (isDetailDirtyRef.current) {
        const confirmed = await showConfirm(
          'You have unsaved changes.',
          'Are you sure you want to switch the Structure and discard these changes?',
        );
        if (!confirmed) return;
      }

      attributesRef.current
        .filter((a) => a.crudStatus === 'I')
        .forEach((a) => deleteAttribute(a.id));

      selectStructure(id);
    },
    [deleteAttribute, selectStructure, showConfirm],
  );

  const handleDeleteStructure = useCallback(
    async (structureItem: Structure) => {
      const confirmed = await showConfirm(
        t('Delete Structure List'),
        structureItem.attributesCount > 0
          ? t(
              'Are you sure you want to delete this Structure List?\nAll lists belonging to this group will be deleted.',
            )
          : t('Are you sure you want to delete this Structure List?'),
      );
      if (!confirmed) return;

      deleteStructure(structureItem.id);
    },
    [deleteStructure, showConfirm, t],
  );

  // Selection Request Handler
  const requestSelection = useCallback(
    (node: any) => {
      // Use Ref for current value to avoid stale closures in Grid Context
      if (node.data) {
        handleSelectStructure(node.data.id);
      } else {
        node.setSelected(true);
      }
    },
    [handleSelectStructure],
  );

  // Initial Default Selection - Watch for data load
  useEffect(() => {
    if (
      structures &&
      selectedStructureId &&
      gridRef.current &&
      gridRef.current.api
    ) {
      const node = gridRef.current.api.getRowNode(String(selectedStructureId));
      if (node) {
        node.setSelected(true);
        // Force refresh to ensure radio button updates
        gridRef.current?.api.refreshCells({
          columns: ['row_selected'],
          force: true,
        });
        // Ensure the node is visible
      }
    }
  }, [selectedStructureId, structures]);

  /* ================= column defs ================= */

  const columnDefs = useMemo<ColDef<Structure>[]>(
    () => [
      {
        colId: 'row_selected',
        type: 'singleRadioColumn',
        cellRendererParams: {
          requestSelection: requestSelection,
        },
      },
      {
        field: 'typeCd',
        headerName: t('Type'),
        flex: 1,
        required: true,
        type: 'selectColumn',
        editable: true,
        cellEditorParams: (params: any) => {
          if (!params.data) return null;

          const usedTypeCodes = getUsedTypeCodes();
          const isInactive = params.data.status === 'N';

          const availableOptions = typeOptions.filter(
            (opt) =>
              opt.value === params.value || !usedTypeCodes.includes(opt.value),
          );
          return {
            options: availableOptions,
          };
        },
        cellRendererParams: (params: any) => {
          return {
            options: typeOptions,
          };
        },
        valueSetter: (params: ValueSetterParams<Structure>) => {
          const newLabel = params.newValue;
          const rowId = params.data.id;

          const selectedOption = typeOptions.find(
            (opt) => opt.value === newLabel,
          );

          if (selectedOption) {
            // 1. Update Grid Data (Visual)
            params.data.typeCd = selectedOption.value;
            params.data.typeNm = selectedOption.label;

            // 2. Update Store (State/Backend)
            updateStructure(rowId, 'typeCd', selectedOption.value);
            updateStructure(rowId, 'typeNm', selectedOption.label);

            return true;
          }
          return false;
        },
      },
      {
        field: 'attributesCount',
        headerName: t('Attributes'),
        width: 90,
        cellStyle: { textAlign: 'right' },
      },
      {
        field: 'status',
        headerName: t('Status'),
        type: 'actionStatus',
        valueSetter: (params: ValueSetterParams<Structure>) => {
          const value = params.newValue;
          const rowId = params.data.id;
          updateStructure(rowId, 'status', value);
          return true;
        },
      },
      {
        headerName: '',
        colId: 'actions',
        width: 30,
        minWidth: 30,
        sortable: false,
        filter: false,
        resizable: false,
        editable: false,
        cellRenderer: ActionMenuCellRenderer,
        cellRendererParams: { onDelete: handleDeleteStructure },
        cellStyle: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        } as CellStyle,
      },
    ],
    [
      getUsedTypeCodes,
      handleDeleteStructure,
      requestSelection,
      t,
      typeOptions,
      updateStructure,
    ],
  );

  /* ================= grid options ================= */

  const rowClassRules = useMemo(
    () => ({
      'row-inactive': (p: RowClassParams<Structure>) => p.data?.status === 'N',
    }),
    [],
  );

  const canAddStructure = structures.length < typeOptions.length;

  const commonGridOptions: GridOptions = {
    ...defaultGridOptions,
    pagination: false,

    stopEditingWhenCellsLoseFocus: true,
    rowSelection: {
      mode: 'singleRow',
      enableClickSelection: false,
      checkboxes: false,
    },
    noRowsOverlayComponentParams: {
      message: `${t('Please add a Structure.')}`,
    },
  };

  const defaultGridTheme = themeQuartz.withParams({
    columnBorder: true,
    wrapperBorder: false,
  });

  /* ================= render ================= */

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
          {t('Structure List')}
          <Box component="span">({structures.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
          onClick={addStructure}
          disabled={!canAddStructure || isLoading}
        >
          {t('ADD STRUCTURE')}
        </Button>
      </Box>
      <Divider />

      {/* Data Grid Section */}
      <AgGridReact<Structure>
        {...commonGridOptions}
        theme={defaultGridTheme}
        pagination={false}
        ref={gridRef}
        rowData={structures}
        columnDefs={columnDefs}
        rowClassRules={rowClassRules}
        overlayLoadingTemplate={isLoading ? '<span></span>' : undefined}
        getRowId={(params) => params.data.id}
      />
    </Box>
  );
}
