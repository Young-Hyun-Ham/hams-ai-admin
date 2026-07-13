'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material';

import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import AddIcon from '@mui/icons-material/Add';

import { languageService } from '@/lib/api/services/languageService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import useAlert from '@/lib/hooks/useAlert';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

/* ============================== Types ============================== */

type LanguageRow = {
  id: string;
  status: 'Y' | 'N';
  language: string;
  code: string;
  isNew?: boolean;
};

type LanguageOption = {
  label: string;
  value: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
};

/* ============================== Component ============================== */
/**
 * LanguageSettingsMerged
 * Manages language configuration with CRUD operations inside a grid dialog.
 */
export default function LanguageSettingsMerged({ open, onClose }: Props) {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm, showAlert } = useAlert();

  const gridRef = useRef<AgGridReact<LanguageRow>>(null);
  const originalRowsRef = useRef<LanguageRow[]>([]);

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<LanguageRow[]>([]);
  const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>([]);

  /* ============================== Load Language Options ============================== */
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await commonCodeService.getDetailCodeList('ICD00006');
        const mapped = (res || []).map((item: any) => {
          const code = item.intg_cd_val_cntn?.toUpperCase();
          const name = item.intg_cd_val_des;

          return {
            value: code,
            label: `${name}(${code})`,
          };
        });

        setLanguageOptions(mapped);
      } catch (error) {
        console.error('Load language options failed', error);
      }
    };

    if (open) fetchOptions();
  }, [open]);

  /* ============================== Fetch Languages ============================== */
  const fetchLanguages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await languageService.getLanguages();
      const mapped: LanguageRow[] = (res || []).map(
        (item: any, index: number) => ({
          id: String(item.id ?? index + 1),
          language: item.lang_nm || '',
          code: (item.lang || '').toUpperCase(),
          status: item.use_yn,
          isNew: false,
        }),
      );

      setRows(mapped);
      originalRowsRef.current = mapped.map((r) => ({ ...r }));
    } catch (error) {
      console.error('Failed to load languages', error);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchLanguages();
    } else {
      setRows([]);
    }
  }, [open, fetchLanguages]);

  /* ============================== Save Handler ============================== */
  const handleSave = async () => {
    setLoading(true);
    try {
      const currentData: LanguageRow[] = [];

      gridRef.current?.api.forEachNode((node) => {
        if (node.data) currentData.push(node.data);
      });

      const invalidRow = currentData.find((r) => !r.code || !r.code.trim());
      if (invalidRow) {
        await showAlert(
          'error',
          'Failed',
          'Please fill in all required fields.',
        );
        return;
      }
      const validData = currentData.filter((r) => r.code);
      const payload = validData.map((r) => ({
        lang: r.code.toLowerCase(),
        lang_nm: r.language,
        use_yn: r.status,
      }));

      await languageService.saveLanguages(payload);
      await fetchLanguages();

      showSnackbar('success', t('Language saved successfully.'));
    } catch (error) {
      showSnackbar('error', t('Failed to save language.'));
      console.error('Failed to save languages', error);
    } finally {
      setLoading(false);
    }
  };

  /* ============================== Delete Handler ============================== */
  const onClickDeleteIcon = useCallback(
    async (row: LanguageRow) => {
      if (row.isNew) {
        setRows((prev) => prev.filter((r) => r.id !== row.id));
        gridRef.current?.api.applyTransaction({ remove: [row] });
        return;
      }

      const confirmed = await showConfirm(
        t('Delete Language'),
        t('Are you sure you want to delete this language?'),
      );

      if (!confirmed) return;

      setLoading(true);
      try {
        await languageService.deleteLanguage([row.code.toLowerCase()]);

        setRows((prev) => prev.filter((r) => r.id !== row.id));
        gridRef.current?.api.applyTransaction({ remove: [row] });

        showSnackbar('success', t('Language deleted successfully.'));
      } catch (error) {
        showSnackbar('error', t('Failed to delete language.'));
        console.error('Failed to delete language', error);
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, t],
  );

  /* ============================== Grid Helpers ============================== */
  const isStatusEditable = useCallback(
    (params: { data?: LanguageRow }) => !params.data?.isNew,
    [],
  );

  const isLanguageEditable = useCallback(
    (params: { data?: LanguageRow }) =>
      params.data?.isNew || params.data?.status === 'Y',
    [],
  );

  const getUsedLanguageCodes = useCallback(
    () => rows.map((r) => r.code).filter(Boolean),
    [rows],
  );

  /* ============================== Column Definitions ============================== */
  const columnDefs: ColDef<LanguageRow>[] = useMemo(
    () => [
      {
        headerName: t('Status'),
        field: 'status',
        flex: 0.1,
        minWidth: 140,
        type: 'actionStatus',
        required: true,
        editable: isStatusEditable,
        cellStyle: { display: 'flex', alignItems: 'center' },
      },
      {
        headerName: t('Language(Code)'),
        field: 'code',
        flex: 1,
        type: 'selectColumn',
        required: true,
        editable: isLanguageEditable,
        cellEditorParams: (params: any) => {
          if (!params.data) return null;

          const usedCodes = getUsedLanguageCodes();
          const availableOptions = languageOptions.filter(
            (opt) =>
              opt.value === params.value || !usedCodes.includes(opt.value),
          );

          return { options: availableOptions };
        },
        cellRendererParams: () => ({
          options: languageOptions,
        }),
      },
      {
        headerName: t('Delete'),
        type: 'deleteIcon',
        minWidth: 80,
        width: 80,
        filter: false,
        cellRendererParams: {
          onDelete: (params: any) => onClickDeleteIcon(params),
        },
      },
    ],
    [
      t,
      languageOptions,
      isLanguageEditable,
      isStatusEditable,
      onClickDeleteIcon,
      getUsedLanguageCodes,
    ],
  );

  /* ============================== Row Management ============================== */
  const handleAddRow = () => {
    const newRow: LanguageRow = {
      id: String(Date.now()),
      status: 'Y',
      language: '',
      code: '',
      isNew: true,
    };

    gridRef.current?.api.applyTransaction({ add: [newRow], addIndex: 0 });
    setRows((prev) => [newRow, ...prev]);

    setTimeout(() => {
      gridRef.current?.api.startEditingCell({
        rowIndex: 0,
        colKey: 'code',
      });
    }, 50);
  };

  const hasChanges = useMemo(() => {
    if (rows.some((r) => r.isNew)) return true;

    return rows.some((r) => {
      const original = originalRowsRef.current.find((o) => o.id === r.id);
      if (!original) return true;

      return (
        r.status !== original.status ||
        r.code !== original.code ||
        r.language !== original.language
      );
    });
  }, [rows]);

  const onCellValueChanged = useCallback(() => {
    const updatedRows: LanguageRow[] = [];

    gridRef.current?.api.forEachNode((node) => {
      if (node.data) updatedRows.push({ ...node.data });
    });

    setRows(updatedRows);
  }, []);

  /* ============================== Render ============================== */
  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (reason === 'backdropClick') return;
        onClose();
      }}
      maxWidth="md"
      fullWidth
    >
      <AppLoadingOverlay loading={loading} />

      <DialogTitle sx={{ borderBottom: '1px solid #eee', py: 1.5 }}>
        <Typography fontSize={20} fontWeight={600}>
          {t('Language Settings')}
        </Typography>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          bgcolor: '#f5f5f5',
        }}
      >
        <Box sx={{ width: '100%', minWidth: 0 }}>
          <Box
            sx={{
              flex: 1,
              bgcolor: 'white',
              borderRadius: 1,
              border: '1px solid #e0e0e0',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              display="flex"
              justifyContent="flex-end"
              alignItems="center"
              p={1}
              borderBottom="1px solid #e0e0e0"
            >
              <Button
                variant="text"
                startIcon={<AddIcon />}
                size="small"
                onClick={handleAddRow}
                sx={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}
              >
                {t('ADD LANGUAGE')}
              </Button>
            </Box>

            <Box sx={{ width: '100%', height: 400 }}>
              <AgGridReact<LanguageRow>
                ref={gridRef}
                rowData={rows}
                columnDefs={columnDefs}
                {...defaultGridOptions}
                getRowId={(params) => params.data.id}
                animateRows
                singleClickEdit
                stopEditingWhenCellsLoseFocus
                onCellValueChanged={onCellValueChanged}
              />
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{ borderTop: '1px solid #eee', p: 2, bgcolor: 'white' }}
      >
        <Button onClick={onClose} variant="outlined" color="inherit">
          {t('Cancel')}
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          color="primary"
          disabled={!hasChanges || loading}
        >
          {t('Save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
