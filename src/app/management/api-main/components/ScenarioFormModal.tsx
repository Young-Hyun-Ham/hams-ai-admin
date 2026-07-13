'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Typography,
  Divider,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef, GridApi, CellValueChangedEvent } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

export interface ScenarioRow {
  id: string;
  name: string;
  description: string;
}

export interface ScenarioFormSubmitData {
  items: ScenarioRow[];
}

const genId = () =>
  `sc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
const emptyRow = (): ScenarioRow => ({
  id: genId(),
  name: '',
  description: '',
});

interface ScenarioFormModalProps {
  open: boolean;
  initialData?: ScenarioRow[];
  onClose: () => void;
  onSubmit: (data: ScenarioFormSubmitData) => void;
}

export default function ScenarioFormModal({
  open,
  initialData,
  onClose,
  onSubmit,
}: ScenarioFormModalProps) {
  const { t } = useTranslation();
  const gridApiRef = useRef<GridApi | null>(null);
  const [rows, setRows] = useState<ScenarioRow[]>([emptyRow()]);
  const initialSnapshotRef = useRef<string>(''); // JSON snapshot of rows at open

  /* Reset when modal opens */
  useEffect(() => {
    if (!open) return;
    const startRows =
      initialData && initialData.length > 0
        ? initialData.map((r) => ({ ...r }))
        : [];
    setRows(startRows);
    initialSnapshotRef.current = JSON.stringify(startRows);
  }, [open, initialData]);

  const handleAddRow = () => {
    const newRow = emptyRow();
    setRows((prev) => [...prev, newRow]);
  };

  const handleCellValueChanged = useCallback(
    (e: CellValueChangedEvent<ScenarioRow>) => {
      setRows((prev) =>
        prev.map((r) =>
          r.id === e.data.id
            ? { ...r, [e.colDef.field as string]: e.newValue }
            : r,
        ),
      );
    },
    [],
  );

  const duplicateIds = useMemo<Set<string>>(() => {
    const seen = new Map<string, string>();
    const dupes = new Set<string>();
    for (const r of rows) {
      const key = r.name?.trim().toLowerCase();
      if (!key) continue;
      if (seen.has(key)) {
        dupes.add(r.id);
        dupes.add(seen.get(key)!);
      } else {
        seen.set(key, r.id);
      }
    }
    return dupes;
  }, [rows]);

  const isValid =
    rows.length > 0 &&
    rows.every((r) => r.name?.trim() !== '') &&
    rows.every((r) => r.description?.trim() !== '') &&
    duplicateIds.size === 0;

  const isDirty = JSON.stringify(rows) !== initialSnapshotRef.current;

  const handleSave = () => {
    if (!isValid) return;
    gridApiRef.current?.stopEditing();
    const valid = rows.filter(
      (r) => r.name.trim() !== '' && r.description.trim() !== '',
    );
    onSubmit({ items: valid });
    onClose();
  };

  const columnDefs = useMemo<ColDef<ScenarioRow>[]>(
    () => [
      {
        headerName: '#',
        width: 50,
        minWidth: 50,
        maxWidth: 50,
        sortable: false,
        resizable: false,
        editable: false,
        valueGetter: (p) => (p.node?.rowIndex ?? 0) + 1,
        cellStyle: { textAlign: 'center', color: '#999' },
      },
      {
        headerName: t('Name'),
        field: 'name',
        flex: 2,
        editable: true,
        required: true,
        singleClickEdit: true,
        cellEditor: 'agTextCellEditor',
        cellEditorParams: { maxLength: 100 },
        cellClassRules: {
          'ag-invalid-cell': (p) => {
            const val: string = p.value ?? '';
            return val.trim() === '' || duplicateIds.has(p.data?.id ?? '');
          },
        },
        tooltipValueGetter: (p) =>
          duplicateIds.has(p.data?.id ?? '') ? t('Duplicate name') : undefined,
      },
      {
        headerName: t('Description'),
        field: 'description',
        flex: 3,
        editable: true,
        required: true,
        singleClickEdit: true,
        cellEditor: 'agTextCellEditor',
        cellEditorParams: { maxLength: 500 },
        cellClassRules: {
          'ag-invalid-cell': (p) => {
            const val: string = p.value ?? '';
            return val.trim() === '';
          },
        },
      },
    ],
    [t, duplicateIds],
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        backdrop: { style: { backgroundColor: 'rgba(0,0,0,0.45)' } },
      }}
      sx={{
        zIndex: 11000,
        '& .MuiPaper-root': { borderRadius: 2, overflow: 'hidden' },
      }}
    >
      <DialogContent sx={{ p: 2.5 }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={1.5}
        >
          <Typography variant="subtitle1" fontWeight={600}>
            {t('Validation Scenario')}
          </Typography>
          <Button
            variant="text"
            size="small"
            startIcon={<AddCircleOutlineIcon />}
            onClick={handleAddRow}
            sx={{ fontWeight: 'bold', textTransform: 'none' }}
          >
            {t('Add Row')}
          </Button>
        </Box>

        <Box sx={{ height: 320 }}>
          <AgGridReact<ScenarioRow>
            {...defaultGridOptions}
            rowData={rows}
            columnDefs={columnDefs}
            onGridReady={(p) => {
              gridApiRef.current = p.api;
            }}
            onCellValueChanged={handleCellValueChanged}
            singleClickEdit
            stopEditingWhenCellsLoseFocus
            suppressRowHoverHighlight={false}
            context={{ highlightReadOnly: false }}
            pagination={false}
            getRowId={(p) => p.data.id}
          />
        </Box>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ py: 1.5, px: 2.5, gap: 1 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            height: 32,
            textTransform: 'none',
            borderColor: 'text.primary',
            color: 'text.primary',
          }}
        >
          {t('Cancel')}
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!isValid || !isDirty}
          sx={{ height: 32, textTransform: 'none', minWidth: 64 }}
        >
          {t('SAVE')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
