'use client';

import React, { useMemo, useEffect, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Stack,
  Grid,
  Typography,
  styled,
  TypographyProps,
  alpha,
  Divider,
} from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

import { useApiMainStore } from '../utils/apiMainStore';
import ScenarioFormModal, {
  ScenarioRow,
  ScenarioFormSubmitData,
} from './ScenarioFormModal';

import type { ColDef } from 'ag-grid-community';

import { COLORS } from '@/lib/constants/color';
import SelectWithLabel from '@/components/common/Select';
import SectionArea from '@/components/common/SectionArea';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { apiMainService } from '@/lib/api/services/apiMainService';
import {
  ApiMainApiInfo,
  ApiMainDtoInfo,
  ApiMainPrmtInfo,
  ApiMainDtoLst,
} from '@/lib/types/apiMain';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';

interface RightSectionProps {
  api_info: ApiMainApiInfo | null;
  user_qt: string | null;
  prmt_id: string | null;
  handleCloseSection: () => void;
  setLoading?: (loading: boolean) => void;
  onReloadAll?: () => void;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: React.Dispatch<React.SetStateAction<boolean>>;
}

interface RightAreaProps {
  api_info: ApiMainApiInfo | null;
  user_qt: string | null;
  prmt_id: string | null;
  setLoading?: (loading: boolean) => void;
  onReloadAll?: () => void;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: React.Dispatch<React.SetStateAction<boolean>>;
}

interface FirstAreaProps {
  api_info: ApiMainApiInfo | null;
  user_qt: string | null;
}

interface ScenarioAreaProps {
  api_info: ApiMainApiInfo | null;
  prmt_id: string | null;
  setDtoInfo: (data: ApiMainDtoInfo) => void;
  dtoType: 'req' | 'res';
  setDtoType: (val: 'req' | 'res') => void;
  setLoading?: (loading: boolean) => void;
  onReloadAll?: () => void;
  hasUnsavedChanges: boolean;
}

interface DtoGridAreaProps {
  api_info: ApiMainApiInfo | null;
  dtoInfo: ApiMainDtoInfo | null;
  setDtoInfo: (data: ApiMainDtoInfo) => void;
  dtoType: 'req' | 'res';
  isReadOnly: boolean;
  handleCloseSection: () => void;
  setLoading?: (loading: boolean) => void;
  onReloadAll?: () => void;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: React.Dispatch<React.SetStateAction<boolean>>;
}

const IntentLabel = styled(Typography)<TypographyProps>(() => ({
  color: COLORS.primary.main,
  fontWeight: 800,
  fontSize: '0.7rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '4px',
}));

const StandardLabel = styled(Typography)<TypographyProps>(() => ({
  color: COLORS.text.primary,
  fontWeight: 700,
  fontSize: '13px',
  marginBottom: '4px',
}));

const FirstArea = ({ api_info, user_qt }: FirstAreaProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const mainQueries = api_info?.intt_info ?? [];
  const similarQueries = api_info?.intt_txt ?? [];
  const keywordQueries = api_info?.dmn_tag_str ?? [];

  const handleGoToIntent = useCallback(() => {
    const intentId = mainQueries[0]?.intt_id;
    if (intentId) {
      router.push(`/management/intent?id=${intentId}`);
    }
  }, [mainQueries, router]);

  return (
    <Stack sx={{ width: '100%', height: '100%', p: 0 }}>
      {user_qt && (
        <Box
          sx={{
            border: '1px solid',
            borderColor: COLORS.grey[300],
            borderRadius: 2,
            overflowX: 'auto',
            padding: 1,
            bgcolor: COLORS.grey[50],
            mb: 1,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: COLORS.text.secondary,
              display: 'block',
              mb: 0.5,
            }}
          >
            {t(
              'User Questions (Questions with unsatisfactory responses checked)',
            )}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {user_qt}
          </Typography>
        </Box>
      )}
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0, gap: 1 }}>
        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            bgcolor: alpha(COLORS.primary.main, 0.02),
            border: '1px solid',
            borderColor: COLORS.grey[300],
            borderRadius: 2,
            p: 1,
          }}
        >
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            mb={0.5}
          >
            <IntentLabel sx={{ mb: 0 }}>{t('Main Query')}</IntentLabel>
            <Button
              variant="contained"
              size="small"
              onClick={handleGoToIntent}
              sx={{
                height: 18,
                fontSize: '0.6rem',
                px: 1,
                minWidth: 'auto',
                textTransform: 'none',
                fontWeight: 700,
                bgcolor: COLORS.primary.main,
                '&:hover': { bgcolor: COLORS.primary.dark },
              }}
            >
              {t('Intent Go')}
            </Button>
          </Box>
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {mainQueries.map((item) => (
              <Typography fontSize={13} key={item.intt_id} sx={{ py: 0.25 }}>
                • {item.intt_txt_val}
              </Typography>
            ))}
          </Box>
        </Stack>
        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            bgcolor: alpha(COLORS.primary.main, 0.02),
            border: '1px solid',
            borderColor: COLORS.grey[300],
            borderRadius: 2,
            p: 1,
          }}
        >
          <IntentLabel>{t('Similar Query')}</IntentLabel>
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {similarQueries.map((item) => (
              <Typography
                fontSize={13}
                key={`${item.intt_id}-${item.intt_seq}`}
                sx={{ py: 0.25 }}
              >
                • {item.intt_txt_val}
              </Typography>
            ))}
          </Box>
        </Stack>
        <Stack
          sx={{
            flex: 1,
            minWidth: 0,
            minHeight: 0,
            bgcolor: alpha(COLORS.primary.main, 0.02),
            border: '1px solid',
            borderColor: COLORS.grey[300],
            borderRadius: 2,
            p: 1,
          }}
        >
          <IntentLabel>{t('Keyword')}</IntentLabel>
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {keywordQueries.map((item) => (
              <Typography fontSize={13} key={item.intt_id} sx={{ py: 0.25 }}>
                # {item.dmn_tag_nm}
              </Typography>
            ))}
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
};

const ValidationScenarioArea = ({
  api_info,
  prmt_id,
  setDtoInfo,
  dtoType,
  setDtoType,
  setLoading,
  hasUnsavedChanges,
}: ScenarioAreaProps) => {
  const { t } = useTranslation();
  const { showConfirm } = useAlert();
  const [selectedPrmt, setSelectedPrmt] = useState<string>('');
  const [rowData, setRowData] = useState<ApiMainPrmtInfo[]>([]);
  const [scenarioModalOpen, setScenarioModalOpen] = useState(false);
  const [scenarioModalData, setScenarioModalData] = useState<ScenarioRow[]>([]);

  const [localPrmtLst, setLocalPrmtLst] = useState<ApiMainApiInfo['prmt_lst']>(
    [],
  );

  const confirmUnsavedChanges = useCallback(async (): Promise<boolean> => {
    if (!hasUnsavedChanges) return true;
    return await showConfirm(
      t('Unsaved Changes'),
      t('You have unsaved changes. Do you want to discard them?'),
    );
  }, [showConfirm, t, hasUnsavedChanges]);

  useEffect(() => {
    setLocalPrmtLst(api_info?.prmt_lst ?? []);
  }, [api_info]);

  const prmtOptions = useMemo(() => {
    return localPrmtLst.map((item) => ({
      label: item.prmt_set_nm,
      value: item.prmt_set_id,
    }));
  }, [localPrmtLst]);

  useEffect(() => {
    if (!prmtOptions.length) {
      setSelectedPrmt('');
      return;
    }
    const valid = prmtOptions.find((o) => o.value === prmt_id);
    setSelectedPrmt(valid?.value ?? prmtOptions[0].value);
  }, [prmtOptions, prmt_id]);

  useEffect(() => {
    if (!api_info?.dto_lst?.[0]?.api_defn_id) return;
    //if (!selectedPrmt) return;
    const loadScenario = async () => {
      try {
        if (setLoading) setLoading(true);
        const res = await apiMainService.getDtoInfo(
          api_info?.dto_lst?.[0]?.api_defn_id,
          selectedPrmt ?? '',
        );
        setRowData(res?.prmt_info ?? []);
        setDtoInfo(res);
      } finally {
        if (setLoading) setLoading(false);
      }
    };

    loadScenario();
  }, [selectedPrmt, api_info]);

  const handleOpenScenario = () => {
    const existing: ScenarioRow[] = localPrmtLst.map((p) => ({
      id: p.prmt_set_id,
      name: p.prmt_set_nm ?? '',
      description: p.prmt_set_des ?? '',
    }));
    setScenarioModalData(existing);
    setScenarioModalOpen(true);
  };

  const handleScenarioSubmit = async (data: ScenarioFormSubmitData) => {
    const api_defn_id = api_info?.dto_lst?.[0]?.api_defn_id;
    if (!api_defn_id) return;
    try {
      if (setLoading) setLoading(true);
      await apiMainService.upsertPrmtSet(
        api_defn_id,
        data.items.map((item) => ({
          prmt_set_id: item.id.startsWith('sc_') ? undefined : item.id,
          prmt_set_nm: item.name,
          prmt_set_des: item.description || undefined,
        })),
      );
      const fresh = await apiMainService.getApiInfo(api_defn_id);
      if (fresh?.prmt_lst) {
        setLocalPrmtLst(fresh.prmt_lst);
      }
    } catch (err) {
      console.error('[ScenarioFormModal] upsert failed:', err);
    } finally {
      if (setLoading) setLoading(false);
    }
  };

  const columnDefs = useMemo<ColDef<ApiMainPrmtInfo>[]>(
    () => [
      {
        headerName: t('Keyword'),
        field: 'prmt_set_nm',
        width: 120,
        editable: false,
      },
      {
        headerName: t('Mandatory DTO Field'),
        field: 'api_dto_fld_nm',
        width: 200,
        editable: false,
      },
      {
        headerName: t('Mandatory Policy'),
        field: 'api_fld_ovrd_des',
        editable: false,
        flex: 1,
      },
    ],
    [t],
  );

  return (
    <Stack
      sx={{
        flex: '0 0 auto',
        bgcolor: alpha(COLORS.primary.main, 0.02),
        border: '1px solid',
        borderColor: COLORS.grey[300],
        borderRadius: 2,
        p: 1,
      }}
    >
      <Stack direction="row" spacing={1} pb={1}>
        <Box>
          <StandardLabel sx={{ mb: 0 }}>{t('DTO')}</StandardLabel>
          <SelectWithLabel
            label=""
            size="small"
            sx={{ minWidth: 200 }}
            options={[
              { label: 'Request', value: 'req' },
              { label: 'Response', value: 'res' },
            ]}
            value={dtoType}
            MenuProps={{ style: { zIndex: 10000 } }}
            onChange={async (e) => {
              const value = e.target.value as 'req' | 'res';
              const ok = await confirmUnsavedChanges();
              if (!ok) return;
              setDtoType(value);
            }}
          />
        </Box>
        {dtoType === 'req' && (
          <>
            <Box>
              <StandardLabel sx={{ mb: 0 }}>
                {t('Validation Scenario')}
              </StandardLabel>
              <SelectWithLabel
                label=""
                size="small"
                sx={{ minWidth: 200 }}
                options={prmtOptions}
                value={selectedPrmt}
                disabled={!prmtOptions.length}
                onChange={async (e) => {
                  const ok = await confirmUnsavedChanges();
                  if (!ok) return;
                  const value = e.target.value as string;
                  setSelectedPrmt(value);
                }}
                MenuProps={{ style: { zIndex: 10000 } }}
              />
            </Box>
            <Box display="flex" alignItems="flex-end">
              <Button
                variant="outlined"
                size="small"
                onClick={handleOpenScenario}
                disabled={!api_info?.dto_lst?.length}
                sx={{ height: 24, textTransform: 'none', fontSize: 12 }}
              >
                {t('Scenario')}
              </Button>
            </Box>
          </>
        )}
      </Stack>
      {dtoType === 'req' && (
        <>
          <Divider sx={{ mx: -1, mb: 1 }} />
          <Box sx={{ height: '100px' }}>
            <AgGridReact
              rowData={rowData}
              {...defaultGridOptions}
              columnDefs={columnDefs}
              suppressRowHoverHighlight
              context={{ highlightReadOnly: false }}
              pagination={false}
            />
          </Box>
        </>
      )}

      <ScenarioFormModal
        open={scenarioModalOpen}
        initialData={scenarioModalData}
        onClose={() => setScenarioModalOpen(false)}
        onSubmit={handleScenarioSubmit}
      />
    </Stack>
  );
};

const DtoGridArea = ({
  api_info,
  dtoInfo,
  setDtoInfo,
  dtoType,
  isReadOnly,
  handleCloseSection,
  setLoading,
  onReloadAll,
  hasUnsavedChanges,
  setHasUnsavedChanges,
}: DtoGridAreaProps) => {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();
  const dtoName =
    dtoType === 'req'
      ? api_info?.dto_lst?.[0]?.in_dto_nm
      : api_info?.dto_lst?.[0]?.out_dto_nm;
  const dtoIn = dtoInfo?.dto_in ?? [];
  const dtoInDtl = dtoInfo?.dto_in_dtl ?? [];
  const dtoOut = dtoInfo?.dto_out ?? [];
  const dtoOutDtl = dtoInfo?.dto_out_dtl ?? [];
  const [reqDetailRows, setReqDetailRows] = useState<any[]>([]);
  const [resDetailRows, setResDetailRows] = useState<any[]>([]);
  const handleReqRowSelect = (event: any) => {
    const row = event.data;
    if (!row?.api_dto_fld_ref_id) {
      setReqDetailRows([]);
      return;
    }
    const rows = dtoInDtl.filter(
      (r) => r.api_dto_id === row.api_dto_fld_ref_id,
    );
    setReqDetailRows(rows);
  };
  const handleResRowSelect = (event: any) => {
    const row = event.data;
    if (!row?.api_dto_fld_ref_id) {
      setResDetailRows([]);
      return;
    }
    const rows = dtoOutDtl.filter(
      (r) => r.api_dto_id === row.api_dto_fld_ref_id,
    );
    setResDetailRows(rows);
  };
  useEffect(() => {
    setReqDetailRows([]);
    setResDetailRows([]);
    setChangeMap({});
  }, [dtoType]);

  const mainRows = dtoType === 'req' ? dtoIn : dtoOut;
  const detailRows = dtoType === 'req' ? reqDetailRows : resDetailRows;
  const handleRowClick =
    dtoType === 'req' ? handleReqRowSelect : handleResRowSelect;

  const [changeMap, setChangeMap] = useState<Record<string, ApiMainDtoLst>>({});
  const mergeChanges = (rows: ApiMainDtoLst[]) => {
    return rows.map((row) => {
      const key = `${row.api_dto_id}_${row.api_dto_fld_id}_${row.prmt_set_id}`;
      return { ...(changeMap[key] ?? row) };
    });
  };
  const handleCellValueChanged = (event: any) => {
    const row = event.data;
    const key = `${row.api_dto_id}_${row.api_dto_fld_id}_${row.prmt_set_id}`;
    setChangeMap((prev) => ({
      ...prev,
      [key]: { ...row },
    }));
  };
  const handleSave = async () => {
    if (isReadOnly) return;
    const payload = Object.values(changeMap);
    if (!payload.length) return;
    try {
      if (setLoading) setLoading(true);
      await apiMainService.upsertDtoOvrd(payload);
      setChangeMap({});
      //const res = await apiMainService.getDtoInfo(
      //  api_info?.dto_lst?.[0]?.api_defn_id,
      //  payload[0].prmt_set_id,
      //);
      //setDtoInfo(res);
      onReloadAll?.();
      showSnackbar('success', t('DTO override saved successfully.'));
    } finally {
      if (setLoading) setLoading(false);
    }
  };
  useEffect(() => {
    setReqDetailRows([]);
    setResDetailRows([]);
    setChangeMap({});
  }, [dtoInfo]);

  useEffect(() => {
    if (setHasUnsavedChanges) {
      const hasChanges = Object.keys(changeMap).length > 0;
      setHasUnsavedChanges(hasChanges);
    }
  }, [changeMap, setHasUnsavedChanges]);

  const isRouteMode = useApiMainStore((s) => s.isRouteMode);
  const columnDefs = useMemo<ColDef<ApiMainDtoLst>[]>(
    () => [
      {
        headerName: t('Field'),
        field: 'api_dto_fld_nm',
        flex: 1,
        editable: false,
      },
      {
        headerName: t('Type'),
        field: 'api_dto_fld_data_tp_cd',
        flex: 1,
        editable: false,
      },
      {
        headerName: t('Regex'),
        field: 'valid_rege_cntn',
        flex: 1,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
      },
      {
        headerName: t('Length min~max'),
        width: 100,
        colId: 'min_max_ln',
        field: 'min_max_ln' as any,
        type: 'range',
        valueGetter: (params) => {
          if (!params.data) return null;
          return {
            from_val: params.data.min_ln,
            to_val: params.data.max_ln,
          };
        },
        valueSetter: (params) => {
          if (!params.data) return false;

          const oldMin = params.data.min_ln;
          const oldMax = params.data.max_ln;
          params.data.min_ln = params.newValue?.from_val;
          params.data.max_ln = params.newValue?.to_val;
          return true;
        },
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
      },
      {
        headerName: t('Sample'),
        field: 'samp_val',
        flex: 1,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
      },
      {
        headerName: t('Enum Value'),
        field: 'enum_val',
        flex: 1,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
      },
      {
        headerName: t('Description'),
        field: 'api_fld_ovrd_des',
        flex: 1,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
      },
      {
        headerName: t('Mandatory'),
        field: 'api_fld_ovrd_mand_yn',
        type: 'checkboxColumn',
        width: 100,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
        valueGetter: (params) => params.data?.api_fld_ovrd_mand_yn === 'Y',
        valueSetter: (params) => {
          if (!params.data) return false;
          params.data.api_fld_ovrd_mand_yn = params.newValue ? 'Y' : 'N';
          return true;
        },
      },
      {
        headerName: t('Delete'),
        field: 'api_fld_ovrd_use_yn',
        type: 'checkboxColumn',
        width: 80,
        editable: (params) => !isReadOnly && !params.data?.api_dto_fld_ref_id,
        valueGetter: (params) => params.data?.api_fld_ovrd_use_yn === 'Y',
        valueSetter: (params) => {
          if (!params.data) return false;
          params.data.api_fld_ovrd_use_yn = params.newValue ? 'Y' : 'N';
          return true;
        },
      },
    ],
    [t, isReadOnly],
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
        bgcolor: alpha(COLORS.primary.main, 0.02),
        border: '1px solid',
        borderColor: COLORS.grey[300],
        borderRadius: 2,
        p: 1,
      }}
    >
      <Stack direction="row" spacing={1} sx={{ pb: 0.5 }}>
        <Box display="flex" alignItems="center">
          <StandardLabel sx={{ mb: 0 }}>
            {t('DTO Name')}:{' '}
            <Box
              component="span"
              sx={{ color: COLORS.primary.main, fontWeight: 800 }}
            >
              {dtoName ?? '-'}
            </Box>
          </StandardLabel>
        </Box>
      </Stack>
      <Divider sx={{ mx: -1, my: 0.5 }} />
      <Box sx={{ flex: 1 }}>
        <AgGridReact
          rowData={mergeChanges(mainRows)}
          {...defaultGridOptions}
          columnDefs={columnDefs}
          suppressRowHoverHighlight
          context={{ highlightReadOnly: false }}
          pagination={false}
          getRowId={(params) =>
            `${params.data.api_dto_id}_${params.data.api_dto_fld_id}_${params.data.prmt_set_id}`
          }
          onRowClicked={handleRowClick}
          onCellValueChanged={handleCellValueChanged}
        />
      </Box>
      {detailRows.length > 0 && (
        <>
          <Divider sx={{ mx: -1, my: 0.5 }} />
          <Box sx={{ flex: 1 }}>
            <AgGridReact
              rowData={mergeChanges(detailRows)}
              {...defaultGridOptions}
              columnDefs={columnDefs}
              suppressRowHoverHighlight
              context={{ highlightReadOnly: false }}
              pagination={false}
              onCellValueChanged={handleCellValueChanged}
              getRowId={(params) =>
                `${params.data.api_dto_id}_${params.data.api_dto_fld_id}_${params.data.prmt_set_id}`
              }
            />
          </Box>
        </>
      )}
      <Box display="flex" justifyContent="end" gap={1}>
        {isRouteMode && (
          <Button variant="outlined" onClick={handleCloseSection}>
            {t('Close')}
          </Button>
        )}
        <Button
          onClick={handleSave}
          disabled={isReadOnly || !hasUnsavedChanges}
        >
          {t('Save')}
        </Button>
      </Box>
    </Box>
  );
};

export const ApiMainRightSection = ({
  api_info,
  user_qt,
  prmt_id,
  handleCloseSection,
  setLoading,
  onReloadAll,
  hasUnsavedChanges,
  setHasUnsavedChanges,
}: RightSectionProps) => {
  const { t } = useTranslation();
  const [dtoInfo, setDtoInfo] = useState<ApiMainDtoInfo | null>(null);
  const [dtoType, setDtoType] = useState<'req' | 'res'>('req');

  // Reset DTO info when api_info changes to avoid stale data
  useEffect(() => {
    setDtoInfo(null);
  }, [api_info]);

  return (
    <Grid
      container
      direction="column"
      sx={{ height: '100%', gap: 1, flexWrap: 'nowrap' }}
      className="api-main-right-area"
    >
      <RightStyle />
      <Grid
        sx={{
          flex: 2,
          minHeight: 0,
          bgcolor: 'transparent',
          width: '100%',
          borderRadius: 2,
        }}
      >
        <FirstArea api_info={api_info} user_qt={user_qt} />
      </Grid>
      <Grid
        sx={{
          flexGrow: 1,
          bgcolor: 'transparent',
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          flex: 5,
          minHeight: 0,
        }}
      >
        <ValidationScenarioArea
          api_info={api_info}
          prmt_id={prmt_id}
          setDtoInfo={setDtoInfo}
          dtoType={dtoType}
          setDtoType={setDtoType}
          setLoading={setLoading}
          onReloadAll={onReloadAll}
          hasUnsavedChanges={hasUnsavedChanges}
        />
        <DtoGridArea
          api_info={api_info}
          dtoInfo={dtoInfo}
          setDtoInfo={setDtoInfo}
          dtoType={dtoType}
          isReadOnly={api_info?.prmt_lst?.length === 0 || dtoType === 'res'}
          handleCloseSection={handleCloseSection}
          setLoading={setLoading}
          onReloadAll={onReloadAll}
          hasUnsavedChanges={hasUnsavedChanges}
          setHasUnsavedChanges={setHasUnsavedChanges}
        />
      </Grid>
    </Grid>
  );
};

const RightStyle = () => {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
        .api-main-right-area .ag-overlay svg {
          display: none;
        }`,
      }}
    />
  );
};

export default function RightArea({
  api_info,
  user_qt,
  prmt_id,
  setLoading,
  onReloadAll,
  hasUnsavedChanges,
  setHasUnsavedChanges,
}: RightAreaProps) {
  return (
    <Grid
      size={'auto'}
      sx={{
        transition: 'all 0.3s ease',
        height: '100%',
        flex: 1,
        minWidth: 0,
      }}
    >
      <SectionArea>
        <ApiMainRightSection
          api_info={api_info}
          user_qt={user_qt}
          prmt_id={prmt_id}
          handleCloseSection={() => {}}
          setLoading={setLoading}
          onReloadAll={onReloadAll}
          hasUnsavedChanges={hasUnsavedChanges}
          setHasUnsavedChanges={setHasUnsavedChanges}
        />
      </SectionArea>
    </Grid>
  );
}
