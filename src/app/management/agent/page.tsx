'use client';

/* ============================ React & Libraries ============================ */
import { useCallback, useEffect, useState } from 'react';
import { Box, Button, Portal, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import AgentTable from './components/AgentTable';
import DefaultTemplate from './components/DefaultTemplate';

/* ============================ Types ============================ */
import CustomFormat from './components/CustomFormat';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import type {
  AgentGridRow,
  AgentMappingItem,
  AgentMappingRequest,
  CustomFormatGridRow,
  TemplateTypeCode,
} from '@/lib/types/agent';
import type { FormatRes } from '@/lib/types/format';

/* ============================ Services & Hooks ============================ */
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { agentService } from '@/lib/api/services/agentService';
import { formatService } from '@/lib/api/services/formatService';
import useAlert from '@/lib/hooks/useAlert';

/* ============================ Constants ============================ */
import { COLORS } from '@/lib/theme';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

/* ============================================================================
 * AgentManagementPage
 * Main page component for managing agent-template mapping
 * ============================================================================ */
export default function AgentManagementPage() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm } = useAlert();

  /* ============================ State ============================ */
  const [openTemplatePopup, setOpenTemplatePopup] = useState(false);
  const [openCustomFormatPopup, setOpenCustomFormatPopup] = useState(false);
  const [selectedAgentRow, setSelectedAgentRow] = useState<AgentGridRow | null>(
    null,
  );

  const [agentNameOptions, setAgentNameOptions] = useState<
    { value: string; label: string }[]
  >([]);

  const [rowData, setRowData] = useState<AgentGridRow[]>([]);
  const [customFormatRowData, setCustomFormatRowData] = useState<
    CustomFormatGridRow[]
  >([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [deletedCustomFormatIds, setDeletedCustomFormatIds] = useState<
    string[]
  >([]);
  const [loading, setLoading] = useState(false);

  const [formatMap, setFormatMap] = useState<
    Record<string, { type: TemplateTypeCode; typeName: string; name: string }>
  >({});
  const [codeToTypeMap, setCodeToTypeMap] = useState<Record<string, string>>(
    {},
  );

  const hasEdit = (rows: { _isNew?: boolean; _isEdit?: boolean }[]) =>
    rows.some((r) => r._isNew || r._isEdit);

  const hasEditAgent =
    hasEdit(rowData) ||
    hasEdit(customFormatRowData) ||
    deletedCustomFormatIds.length > 0;

  /* ============================ Helpers ============================ */
  const isTemplateTypeCode = (value?: string): value is TemplateTypeCode =>
    value === 'TXT' || value === 'TBL' || value === 'CHT' || value === 'DSH';

  /* ============================
   * Load agent name options
   * ============================ */
  useEffect(() => {
    const fetchAgentNameOptions = async () => {
      try {
        const res = await commonCodeService.getDetailCodeList('ICD00011');
        setAgentNameOptions(
          res.map((item) => ({
            value: item.intg_cd_val_cntn,
            label: item.intg_cd_val_des ?? item.intg_cd_val_cntn,
          })),
        );
      } catch (error) {
        console.error('Failed to load agent name options', error);
      }
    };

    fetchAgentNameOptions();
  }, []);

  /* ============================
   * Load format & code mapping
   * ============================ */
  useEffect(() => {
    const fetchFormatData = async () => {
      try {
        const [codeRes, formatRes] = await Promise.all([
          commonCodeService.getDetailCodeList('ICD00026'),
          formatService.getFormatList(null, null, null, 'Y', null, null),
        ]);

        const tempCodeMap: Record<string, string> = {};
        codeRes.forEach((code) => {
          if (!code.intg_cd_val_cntn || !code.intg_cd_val_des) return;
          const normalizedType = code.intg_cd_val_cntn.trim();

          if (isTemplateTypeCode(normalizedType)) {
            tempCodeMap[code.intg_cd_val_cntn] = code.intg_cd_val_des;
          }
        });
        setCodeToTypeMap(tempCodeMap);

        const tempFormatMap: Record<
          string,
          { type: TemplateTypeCode; typeName: string; name: string }
        > = {};
        (formatRes.items ?? []).forEach((item) => {
          if (!item.temp_id || !item.temp_nm || !item.temp_tp_cd) return;
          const mappedType = tempCodeMap[item.temp_tp_cd];
          if (!mappedType) return;
          tempFormatMap[item.temp_id] = {
            type: item.temp_tp_cd as TemplateTypeCode,
            typeName: mappedType,
            name: item.temp_nm,
          };
        });
        setFormatMap(tempFormatMap);
      } catch (error) {
        console.error('Failed to load format mapping', error);
      }
    };

    fetchFormatData();
  }, []);

  /* ============================
   * Load agent mapping data
   * ============================ */
  const loadAgents = useCallback(async () => {
    if (Object.keys(formatMap).length === 0) return;

    try {
      setLoading(true);
      const res = await agentService.getAgentList();

      setRowData(
        (res.gridData ?? []).map((item) => {
          const format = item.temp_id ? formatMap[item.temp_id] : undefined;
          const customCount =
            item.agt_trgt_tp_cd === 'API'
              ? (res.customFormat ?? []).filter(
                  (cf) => cf.agt_trgt_tp_cd === item.agt_trgt_tp_cd,
                ).length
              : 0;

          return {
            id: item.temp_mapp_id,
            agentName: item.agt_trgt_tp_cd,
            description: '',
            temp_tp_cd: format?.type ?? '',
            temp_tp_nm: format?.typeName ?? '',
            temp_nm: format?.name ?? '',
            temp_id: item.temp_id,
            customFormatCount: customCount,
            _isNew: false,
            _isEdit: false,
          };
        }),
      );

      setCustomFormatRowData(
        (res.customFormat ?? []).map((item) => {
          const format = item.temp_id ? formatMap[item.temp_id] : undefined;
          return {
            temp_mapp_id: item.temp_mapp_id,
            agt_trgt_tp_cd: item.agt_trgt_tp_cd,
            trgt_id: item.trgt_id,
            api_endpt_addrs: item.api_endpt_addrs,
            temp_tp_cd: format?.type ?? '',
            temp_tp_nm: format?.typeName ?? '',
            temp_nm: format?.name ?? '',
            temp_id: item.temp_id,
            _isNew: false,
            _isEdit: false,
          };
        }),
      );

      setDeletedIds([]);
    } catch (error) {
      console.error('Failed to load agents', error);
    } finally {
      setLoading(false);
    }
  }, [formatMap]);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  /* ============================
   * UI Handlers
   * ============================ */
  const handleOpenTemplate = useCallback((row: AgentGridRow) => {
    setSelectedAgentRow(row);
    setOpenTemplatePopup(true);
  }, []);

  const handleOpenCustomFormat = useCallback((row: AgentGridRow) => {
    setSelectedAgentRow(row);
    setOpenCustomFormatPopup(true);
  }, []);

  const handleApplyTemplate = useCallback(
    (template: FormatRes) => {
      if (!selectedAgentRow || !template.temp_tp_cd || !template.temp_id)
        return;

      const mappedType = codeToTypeMap[template.temp_tp_cd];
      if (!mappedType) return;

      setRowData((prev) =>
        prev.map((row) =>
          row === selectedAgentRow
            ? {
                ...row,
                temp_tp_cd: template.temp_tp_cd,
                temp_tp_nm: mappedType,
                temp_nm: template.temp_nm,
                temp_id: template.temp_id,
                _isEdit: true,
              }
            : row,
        ),
      );
      setOpenTemplatePopup(false);
    },
    [selectedAgentRow, codeToTypeMap],
  );

  const handleDeleteAllCustomRow = useCallback(() => {
    setCustomFormatRowData((prev) => {
      setDeletedCustomFormatIds(prev.map((item) => item.temp_mapp_id));
      return [];
    });
  }, []);

  const handleDeleteRow = useCallback(
    async (row: AgentGridRow) => {
      if (row._isNew) {
        setRowData((prev) => prev.filter((r) => r !== row));
        return;
      }

      const confirmed = await showConfirm(
        t('Delete Agent'),
        t('Are you sure you want to delete this Agent?'),
      );
      if (!confirmed) return;

      setLoading(true);
      try {
        await agentService.upsertAgentMapping({
          create: [],
          update: [],
          delete_agents: [row.agentName!],
          delete_cus_fmt_ids: [],
        });

        setRowData((prev) => prev.filter((r) => r.id !== row.id));
        showSnackbar('success', t('Agent deleted successfully'));
      } catch (error) {
        console.error(error);
        showSnackbar('error', t('Agent deletion failed.'));
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, t],
  );

  /* ============================
   * Save handler
   * ============================ */
  const handleSaveAction = async () => {
    const createRows = rowData.filter((r) => r._isNew);
    const updateRows = rowData.filter((r) => r._isEdit && !r._isNew);

    const createCustomFormatRows = customFormatRowData.filter((r) => r._isNew);
    const updateCustomFormatRows = customFormatRowData.filter(
      (r) => r._isEdit && !r._isNew,
    );

    const hasChange = [
      createRows,
      updateRows,
      deletedIds,
      deletedCustomFormatIds,
      createCustomFormatRows,
      updateCustomFormatRows,
    ].some((arr) => arr.length > 0);

    if (!hasChange) return;

    const invalidRow = [...createRows, ...updateRows].find(
      (r) => !r.agentName || !r.temp_id,
    );

    if (invalidRow) {
      showSnackbar('error', t('Please fill in all required fields'));
      return;
    }

    setLoading(true);
    try {
      const createPayload: AgentMappingItem[] = [
        ...createRows.map((row) => ({
          temp_mapp_id: '',
          agt_trgt_tp_cd: row.agentName,
          trgt_id: '',
          temp_id: row.temp_id!,
          df_yn: 'Y',
          use_yn: 'Y',
        })),
        ...createCustomFormatRows.map((row) => ({
          temp_mapp_id: '',
          agt_trgt_tp_cd: row.agt_trgt_tp_cd,
          trgt_id: row.trgt_id,
          temp_id: row.temp_id!,
          df_yn: 'N',
          use_yn: 'Y',
        })),
      ];

      const updatePayload: AgentMappingItem[] = [
        ...updateRows.map((row) => ({
          temp_mapp_id: row.id!,
          agt_trgt_tp_cd: row.agentName,
          trgt_id: '',
          temp_id: row.temp_id!,
          df_yn: 'Y',
          use_yn: 'Y',
        })),
        ...updateCustomFormatRows.map((row) => ({
          temp_mapp_id: row.temp_mapp_id!,
          agt_trgt_tp_cd: row.agt_trgt_tp_cd,
          trgt_id: row.trgt_id,
          temp_id: row.temp_id!,
          df_yn: 'N',
          use_yn: 'Y',
        })),
      ];

      const payload: AgentMappingRequest = {
        create: createPayload,
        update: updatePayload,
        delete_agents: deletedIds,
        delete_cus_fmt_ids: deletedCustomFormatIds,
      };
      await agentService.upsertAgentMapping(payload);

      showSnackbar('success', t('Agent information saved successfully'));
      await loadAgents();
    } catch (error) {
      console.error(error);
      showSnackbar('error', t('Save failed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!customFormatRowData.length) return;

    setRowData((prev) =>
      prev.map((row) => {
        const count = customFormatRowData.filter(
          (cf) => cf.agt_trgt_tp_cd === row.agentName,
        ).length;

        return {
          ...row,
          customFormatCount: count,
        };
      }),
    );
  }, [customFormatRowData]);

  /* ============================ Render ============================ */
  return (
    <Box
      flex={1.5}
      display="flex"
      flexDirection="column"
      bgcolor="white"
      overflow="hidden"
      height="100%"
    >
      <AppLoadingOverlay loading={loading} />
      <SectionArea
        sx={{
          gap: 1.5,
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
        <AgentTable
          rowData={rowData}
          agentNameOptions={agentNameOptions}
          onOpenTemplate={handleOpenTemplate}
          onOpenCustomFormat={handleOpenCustomFormat}
          onDeleteRow={handleDeleteRow}
          onRowsChange={setRowData}
          onDeleteAllCustom={handleDeleteAllCustomRow}
        />
      </SectionArea>
      <DefaultTemplate
        open={openTemplatePopup}
        selectedTemplate={
          selectedAgentRow &&
          isTemplateTypeCode(selectedAgentRow.temp_tp_cd) &&
          selectedAgentRow.temp_nm
            ? {
                type: selectedAgentRow.temp_tp_cd as TemplateTypeCode,
                typeName: selectedAgentRow.temp_tp_nm,
                name: selectedAgentRow.temp_nm,
              }
            : undefined
        }
        onClose={() => setOpenTemplatePopup(false)}
        onApply={handleApplyTemplate}
      />

      <CustomFormat
        open={openCustomFormatPopup}
        rowData={customFormatRowData}
        rowDeleted={deletedCustomFormatIds}
        onClose={() => setOpenCustomFormatPopup(false)}
        onRowsChange={setCustomFormatRowData}
        onDeleteChange={setDeletedCustomFormatIds}
      />

      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={!hasEditAgent || loading}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
