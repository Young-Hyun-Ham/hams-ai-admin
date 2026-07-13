'use client';
import { useMemo, useState, useRef, useCallback } from 'react';
import { Button, Box, Stack, Typography, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import AddIcon from '@mui/icons-material/Add';
import {
  ColDef,
  GetRowIdParams,
  GridOptions,
  RowDataUpdatedEvent,
  themeQuartz,
} from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useForm } from 'react-hook-form';

import { CustomNoRowsOverlay } from '../../../components/grid/CustomNoRowsOverlay';

import { columnTypes, defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import InputWithLabel from '@/components/common/Input';
import { AdminProgram, ProgramQueryParams } from '@/lib/types/program';
import { getPrograms, savePrograms } from '@/lib/api/services';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import FooterArea from '@/components/common/FooterArea';
import SectionArea from '@/components/common/SectionArea';
import useAlert from '@/lib/hooks/useAlert';

interface ProgramState extends AdminProgram {
  isNew?: boolean;
  isChanged?: boolean;
}

export default function Page() {
  const { t } = useTranslation();
  const { register, getValues, setValue, handleSubmit } =
    useForm<ProgramQueryParams>({
      defaultValues: {
        search: '',
      },
    });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ProgramState[]>([]);
  const [gridApi, setGridApi] = useState<any>(null);
  const pendingFocusId = useRef<string | null>(null);
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const onDeleteRaw = useCallback(
    async (rowToDelete: any) => {
      const idToDelete = rowToDelete.pgm_id;
      const confirmed = await showConfirm(
        'Delete Program',
        'Are you sure you want to delete this program?',
        'Delete',
      );
      if (confirmed && idToDelete) {
        if (!rowToDelete) return;
        setLoading(true);
        try {
          if (!rowToDelete.isNew) {
            const resBatch = await savePrograms({
              delete_ids: [rowToDelete.pgm_id],
            });
            if (resBatch.status === 'Failed') {
              const errorMessage =
                resBatch.errors?.[0]?.description || 'Delete failed';
              showSnackbar('error', t(errorMessage));
              return;
            }
          }
          setData((prev) =>
            prev.filter((item) => item.pgm_id !== rowToDelete.pgm_id),
          );
          showSnackbar('success', t('Main key deleted successfully.'));
        } catch (err) {
          console.error(err);
          showSnackbar('error', t('An unexpected error occurred.'));
        } finally {
          setLoading(false);
        }
      }
    },
    [t, showConfirm, showSnackbar],
  );

  const gridColDefs: ColDef<ProgramState>[] = useMemo(
    () => [
      {
        field: 'pgm_id',
        headerName: 'Program ID',
        required: true,
        flex: 0.15,
        editable: false,
        cellStyle: { backgroundColor: '#DDE4EA' },
      },
      {
        field: 'pgm_nm',
        headerName: 'Program Name',
        required: true,
        editable: true,
        flex: 1,
        cellEditorParams: {
          maxLength: 250,
        },
      },
      {
        field: 'pgm_link',
        headerName: 'Link',
        required: true,
        editable: true,
        flex: 1,
        cellEditorParams: {
          maxLength: 2000,
        },
      },
      {
        headerName: 'Delete',
        type: 'deleteIcon',
        cellRendererParams: { onDelete: onDeleteRaw },
      },
    ],
    [],
  );

  const gridTheme = useMemo(() => {
    return themeQuartz.withParams({
      wrapperBorder: false,
      columnBorder: { style: 'solid' },
    });
  }, []);

  const hasNotSaved = useMemo(() => {
    return data.some((item) => item.isNew || item.isChanged);
  }, [data]);

  const confirmUnsavedChanges = useCallback(async (): Promise<boolean> => {
    if (!hasNotSaved) return true;

    return showConfirm(
      t('Unsaved Changes'),
      t('You have unsaved changes. Do you want to discard them?'),
    );
  }, [hasNotSaved, showConfirm, t]);

  const noRowsOverlayComponent = useMemo(() => CustomNoRowsOverlay, []);

  const getRowId = useCallback((params: GetRowIdParams<ProgramState>) => {
    return params.data.pgm_id;
  }, []);

  const onCellValueChanged = useCallback((params: any) => {
    const { data, colDef, newValue, oldValue } = params;

    if (newValue === oldValue) return;

    setData((prevData) =>
      prevData.map((row) => {
        if (row.pgm_id === data.pgm_id) {
          return {
            ...row,
            [colDef.field]: newValue,
            isChanged: !row.isNew,
          };
        }
        return row;
      }),
    );
  }, []);

  const isRequired = (value: any) => {
    return value === null || value === undefined || String(value).trim() === '';
  };

  const handleAddProgram = () => {
    const newId = `new-${Date.now()}`;
    const newProgram: ProgramState = {
      pgm_id: newId,
      pgm_nm: '',
      pgm_des: '',
      pgm_link: '',
      pup_yn: 'N',
      use_yn: 'Y',
      isNew: true,
      isChanged: false,
    };
    pendingFocusId.current = newId;
    setData((prev: ProgramState[]) => [...prev, newProgram]);
  };

  const onRowDataUpdated = useCallback((params: RowDataUpdatedEvent) => {
    if (pendingFocusId.current) {
      const rowId = pendingFocusId.current;

      const node = params.api.getRowNode(rowId);
      if (node && node.rowIndex !== null) {
        params.api.ensureIndexVisible(node.rowIndex);
        params.api.setFocusedCell(node.rowIndex, 'pgm_nm');
      }

      pendingFocusId.current = null;
    }
  }, []);

  const mapToGridState = (items: any[]): ProgramState[] => {
    return items.map((item) => ({
      ...item,
      isNew: false,
      isChanged: false,
    }));
  };

  const onSubmit = async (data: ProgramQueryParams) => {
    const ok = await (confirmUnsavedChanges
      ? confirmUnsavedChanges()
      : Promise.resolve(true));

    if (!ok) return;
    try {
      setLoading(true);
      const res = await getPrograms(data);
      const gridData: ProgramState[] = mapToGridState(res.items);
      setData(gridData);
      if (gridApi) {
        setTimeout(() => {
          gridApi.ensureIndexVisible(0, 'top');
        }, 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onSaveAction = async () => {
    const invalidRow = data.find(
      (row) => isRequired(row.pgm_nm) || isRequired(row.pgm_link),
    );

    if (invalidRow) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Please fill in all required fields in Programs.'),
      );
      if (gridApi) {
        const node = gridApi.getRowNode(invalidRow.pgm_id);
        if (node) gridApi.ensureIndexVisible(node.rowIndex, 'middle');
      }
      return;
    }
    const createdItems = data.filter((item) => item.isNew);
    const updatedItems = data.filter((item) => item.isChanged && !item.isNew);

    if (createdItems.length === 0 && updatedItems.length === 0) {
      showSnackbar('warning', t('No change to save.'));
      return;
    }

    try {
      setLoading(true);

      const resBatch = await savePrograms({
        create: createdItems,
        update: updatedItems,
      });
      if (resBatch.status === 'Failed') {
        const errorMessage = resBatch.errors?.[0]?.description || 'Save failed';
        showSnackbar('error', t(errorMessage));
        return;
      }

      showSnackbar('success', t('Program information saved successfully.'));

      const freshData = await getPrograms(getValues());
      setData(mapToGridState(freshData.items));
    } catch (err) {
      console.error(err);
      showSnackbar('error', t('Save failed!'));
    } finally {
      setLoading(false);
    }
  };

  const commonGridOptions: GridOptions = {
    ...defaultGridOptions,
    pagination: false,
    theme: gridTheme,
    columnTypes: columnTypes,
    animateRows: true,
    headerHeight: 32,
    rowHeight: 30,
    stopEditingWhenCellsLoseFocus: true,
    onCellValueChanged: onCellValueChanged,
    noRowsOverlayComponent: noRowsOverlayComponent,
    noRowsOverlayComponentParams: {
      message: `${t('Please Add Programs')}`,
    },
  };

  const handleClear = async () => {
    const ok = await (confirmUnsavedChanges
      ? confirmUnsavedChanges()
      : Promise.resolve(true));

    if (!ok) return;
    setValue('search', '');
    setData([]);
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Search')}
          sx={{ minWidth: 320 }}
          size="small"
          placeholder={t('Please enter your search item')}
          {...register('search')}
        />
      </SearchArea>
      <SectionArea
        p={1.5}
        mt={1.5}
        pt={0}
        flex={1}
        flexGrow={1}
        overflow={'hidden'}
        gap={0}
      >
        <Box
          sx={{
            p: 0.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Programs')}
            <Box component="span">({data ? data.length : 0})</Box>
          </Typography>

          <Stack direction="row" spacing={2}>
            <Button
              variant="text"
              startIcon={<AddIcon />}
              onClick={handleAddProgram}
              data-keep-grid-focus="true"
              sx={{ fontWeight: 500, textTransform: 'uppercase' }}
            >
              {t('ADD PROGRAM')}
            </Button>
          </Stack>
        </Box>

        <Divider />

        <Box
          sx={{
            p: 0,
            width: '100%',
            height: '100%',
          }}
        >
          <AgGridReact
            {...commonGridOptions}
            getRowId={getRowId}
            onRowDataUpdated={onRowDataUpdated}
            columnDefs={gridColDefs}
            rowData={data}
            onGridReady={(p) => setGridApi(p.api)}
          />
        </Box>
      </SectionArea>
      <FooterArea>
        <Button
          variant="contained"
          onClick={onSaveAction}
          disabled={!hasNotSaved}
        >
          Save
        </Button>
      </FooterArea>
    </Box>
  );
}
