'use client';

/* ============================ External Libraries ============================ */
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import EndPointTable from './EndPointTable';
import CustomFormatTable from './CustomFormatTable';

import type { FormatRes } from '@/lib/types/format';
import type { CustomFormatGridRow } from '@/lib/types/agent';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

/* ============================ Types ============================ */

import { formatService } from '@/lib/api/services/formatService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { NxApis } from '@/lib/types/nxApis';
import useAlert from '@/lib/hooks/useAlert';

/* ============================ Props ============================ */
interface Props {
  open: boolean;
  rowData: CustomFormatGridRow[];
  rowDeleted: string[];
  onClose: () => void;
  onRowsChange: (row: CustomFormatGridRow[]) => void;
  onDeleteChange: (ids: string[]) => void;
}

/* ============================ Component ============================ */
export default function CustomFormat({
  open,
  rowData,
  rowDeleted,
  onClose,
  onRowsChange,
  onDeleteChange,
}: Props) {
  const { t } = useTranslation();
  const [localRows, setLocalRows] = useState<CustomFormatGridRow[]>(rowData);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [endpointData, setEndpointData] = useState<NxApis[]>([]);

  const [templates, setTemplates] = useState<FormatRes[]>([]);
  const [loading, setLoading] = useState(false);
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  useEffect(() => {
    if (open) {
      const clonedData = rowData.map((row) => ({ ...row }));
      setLocalRows(clonedData);
      setDeletedIds([...rowDeleted]);
      setEndpointData([]);
    }
  }, [open, rowData, rowDeleted]);

  /* ============================
   * Load codes and templates
   * ============================ */
  useEffect(() => {
    if (!open) return;

    const initData = async () => {
      try {
        setLoading(true);
        const detailCodes =
          await commonCodeService.getDetailCodeList('ICD00026');

        const subDetailCodes = await commonCodeService.getSubDetailCodeList(
          'ICD00026',
          '',
        );

        const detailCodeMap: Record<string, string> = {};
        detailCodes.forEach((item) => {
          detailCodeMap[item.intg_cd_val_cntn] = item.intg_cd_val_des ?? '';
        });

        const subDetailCodeMap: Record<string, string> = {};
        subDetailCodes.forEach((item) => {
          subDetailCodeMap[item.intg_cd_val_sub_cntn] =
            item.intg_cd_val_sub_des ?? '';
        });

        const res = await formatService.getFormatList(
          null,
          null,
          null,
          'Y',
          null,
          null,
        );

        const mappedTemplates = (res.items ?? []).map((item) => ({
          ...item,
          temp_tp_nm: detailCodeMap[item.temp_tp_cd] ?? item.temp_tp_cd,
          temp_tp_sub_nm:
            subDetailCodeMap[item.temp_tp_dtl_cd] ?? item.temp_tp_dtl_cd,
        }));

        setTemplates(mappedTemplates as any);
      } catch (error) {
        console.error('Failed to load template data', error);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [open]);

  /* ============================ Handlers ============================ */
  const handleAddCustomFormatRow = useCallback(
    (endpoint: NxApis) => {
      setLocalRows((prev) => {
        const isDuplicate = prev.some((row) => row.trgt_id === endpoint.id);

        if (isDuplicate) {
          showSnackbar('error', t('The endpoint already exist!'));
          return prev;
        }

        const newRow: CustomFormatGridRow = {
          temp_mapp_id: '',
          agt_trgt_tp_cd: 'API',
          trgt_id: endpoint.id,
          api_endpt_addrs: endpoint.endPoint,
          temp_id: '',
          _isNew: true,
          _isEdit: true,
        };

        return [...prev, newRow];
      });
    },
    [showSnackbar, t],
  );

  const handleSave = useCallback(() => {
    const invalidCustomRow = localRows.find(
      (r) => !r.agt_trgt_tp_cd || !r.temp_id || !r.trgt_id,
    );
    if (invalidCustomRow) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Please fill in all required fields'),
      );
      return;
    }
    onRowsChange(localRows);
    if (deletedIds.length > 0) {
      onDeleteChange(deletedIds);
    }
    onClose();
  }, [localRows, deletedIds, onRowsChange, onClose, onDeleteChange, t]);

  const handleDeleteRow = useCallback(async (row: CustomFormatGridRow) => {
    if (row._isNew) {
      setLocalRows((prev) => prev.filter((r) => r !== row));
      return;
    }

    setLocalRows((prev) =>
      prev.filter((r) => r.temp_mapp_id !== row.temp_mapp_id),
    );
    setDeletedIds((prev) => {
      if (prev.includes(row.temp_mapp_id)) return prev;
      return [...prev, row.temp_mapp_id];
    });
  }, []);

  const handleRowUpdate = useCallback((newRows: CustomFormatGridRow[]) => {
    setLocalRows(newRows);
  }, []);

  const memoRows = useMemo(() => localRows, [localRows]);

  const hasEditAgent = useMemo(() => {
    const isModified = localRows.some((r) => r._isNew || r._isEdit);
    const isDeleted = deletedIds.length > 0;

    const isValid = localRows.every((r) => r.temp_id);

    return (isModified || isDeleted) && isValid;
  }, [localRows, deletedIds]);

  const handleResetAll = useCallback(() => {
    setEndpointData([]);
  }, [rowData, rowDeleted]);

  /* ============================ Render ============================ */
  return (
    <Dialog
      open={open}
      onClose={onClose}
      id="my-modal-container"
      maxWidth="xl"
      PaperProps={{
        sx: {
          borderRadius: 3,
          width: '1120px',
          height: '640px',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <DialogTitle sx={{ height: '48px', fontSize: '16px' }}>
        {t('Custom Format Setting')}
      </DialogTitle>
      <AppLoadingOverlay loading={loading} />

      <DialogContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 0,
        }}
      >
        <Divider />
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: '1 1 auto',
            gap: 2,
            p: 2,
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              flex: 1,
              bgcolor: 'white',
              borderRadius: 2,
              border: '1px solid #E0E0E0',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
            }}
          >
            <EndPointTable
              onRowsChange={handleAddCustomFormatRow}
              setLoading={setLoading}
              rowData={endpointData}
              setRowData={setEndpointData}
              onResetAll={handleResetAll}
            />
          </Box>

          <Box
            sx={{
              flex: 1,
              bgcolor: 'white',
              borderRadius: 2,
              border: '1px solid #E0E0E0',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
            }}
          >
            <CustomFormatTable
              rowData={memoRows}
              templateList={templates}
              onDeleteRow={handleDeleteRow}
              onRowUpdate={handleRowUpdate}
            />
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="outlined">
          {t('CANCEL')}
        </Button>

        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!hasEditAgent || loading}
        >
          {t('Save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
