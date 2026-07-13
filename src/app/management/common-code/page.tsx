'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Material UI Imports
import Box from '@mui/material/Box';
import { Button, Portal } from '@mui/material';

// Custom Components
import FilterBar from './components/FilterBar';
import MasterTable from './components/MasterTable';
import DetailTable from './components/DetailTable';
import SubTable from './components/SubTable';

// Types and Services
import { COLORS } from '@/lib/theme';
import {
  DetailCodeRow,
  FilterState,
  MasterCodeRes,
  MasterCodeRow,
} from '@/lib/types/commonCode';
import useAlert from '@/lib/hooks/useAlert';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

/**
 * CommonCodePage Component
 * Manages the hierarchical structure of Master, Detail, and Sub-Detail codes.
 */
export default function CommonCodePage() {
  const { t } = useTranslation();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  // --- State: Data ---
  const [masterRows, setMasterRows] = useState<MasterCodeRow[]>([]);
  const [detailRows, setDetailRows] = useState<any[]>([]);
  const [subRows, setSubRows] = useState<any[]>([]);

  // --- State: Selection ---
  const [selectedMaster, setSelectedMaster] = useState<MasterCodeRow | null>(
    null,
  );
  const [selectedDetail, setSelectedDetail] = useState<DetailCodeRow | null>(
    null,
  );
  const lastMasterRef = useRef<MasterCodeRow | null>(null);
  const lastDetailRef = useRef<DetailCodeRow | null>(null);

  // --- State: UI & Pagination ---
  const [loading, setLoading] = useState(false);
  const [pagination] = useState({ page: 0, pageSize: 50 });
  const [filterState, setFilterState] = useState<FilterState>({
    masterCodeId: '',
    masterCodeName: '',
    masterCodeStatus: '',
    masterCodeDescription: '',
  });

  // --- Derived State: Edit Flags ---
  const hasEditMaster = masterRows.some((r) => r._isNew || r._isEdit);
  const hasEditDetail = detailRows.some((r) => r._isNew || r._isEdit);
  const hasEditSub = subRows.some((r) => r._isNew || r._isEdit);

  // --- Data Fetching Functions ---

  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const skip = pagination.page * pagination.pageSize;
      const limit = pagination.pageSize;

      const res = await commonCodeService.getGroupCodeList(
        filterState.masterCodeId || null,
        filterState.masterCodeName || null,
        filterState.masterCodeStatus || null,
        filterState.masterCodeDescription || null,
        skip,
        limit,
      );

      setMasterRows(
        (res ?? []).map((item: MasterCodeRes) => ({
          id: item.intg_cd_id,
          masterCodeId: item.intg_cd_id,
          masterCodeName: item.intg_cd_nm ?? '',
          description: item.intg_cd_des ?? '',
          createdDate: item.cre_dt ?? '',
          status: item.use_yn === 'Y' ? 'Y' : 'N',
        })),
      );
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  }, [filterState, pagination]);

  const loadDetailCodes = useCallback(async (masterCodeId: string) => {
    setLoading(true);
    try {
      const res = await commonCodeService.getDetailCodeList(masterCodeId);
      setDetailRows(
        (res ?? []).map((item: any) => ({
          id: item.intg_cd_val,
          detailCodeId: item.intg_cd_val_cntn,
          newDetailCodeId: item.intg_cd_val_cntn,
          detailCodeName: item.intg_cd_val_des,
          sortOrder: item.intg_cd_val_dsp_seq,
          masterCodeId: masterCodeId,
        })),
      );
    } catch (error) {
      console.error('Load detail code failed', error);
      setDetailRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSubDetailCodes = useCallback(
    async (masterCodeId: string, detailCodeId: string) => {
      setLoading(true);
      try {
        const res = await commonCodeService.getSubDetailCodeList(
          masterCodeId,
          detailCodeId,
        );
        setSubRows(
          (res ?? []).map((item: any) => ({
            id: item.intg_cd_val_sub,
            subCodeId: item.intg_cd_val_sub_cntn,
            newSubCodeId: item.intg_cd_val_sub_cntn,
            subCodeName: item.intg_cd_val_sub_des,
            sortOrder: item.intg_cd_val_sub_dsp_seq,
            masterCodeId,
            detailCodeId,
          })),
        );
      } catch (error) {
        console.error('Load sub detail code failed', error);
        setSubRows([]);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  // --- Action Handlers: Delete ---

  const handleDeleteMaster = useCallback(
    async (row: MasterCodeRow) => {
      if (row._isNew) {
        setMasterRows((prev) =>
          prev.filter((r) => r.masterCodeId !== row.masterCodeId),
        );
        return;
      }
      const confirmed = await showConfirm(
        t('Delete Master Code'),
        detailRows.length > 0
          ? t(
              'Are you sure you want to delete this Master Code?\nAll codes belonging to this group will be deleted.',
            )
          : t('Are you sure you want to delete this Master Code?'),
      );

      if (!confirmed) return;
      setLoading(true);
      try {
        await commonCodeService.deleteGroupCode({
          intg_cd_id: row.masterCodeId,
          del_yn: 'Y',
        });
        setMasterRows((prev) =>
          prev.filter((r) => r.masterCodeId !== row.masterCodeId),
        );
        showSnackbar('success', t('Deleted successfully.'));
      } catch (error) {
        showSnackbar('error', t('Delete failed.'));
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, detailRows.length, t],
  );

  const handleDeleteDetail = useCallback(
    async (row: DetailCodeRow) => {
      if (row._isNew) {
        setDetailRows((prev) =>
          prev.filter((r) => r.detailCodeId !== row.detailCodeId),
        );
        return;
      }
      const confirmed = await showConfirm(
        t('Delete Detail Code'),
        subRows.length > 0
          ? t(
              'Are you sure you want to delete this Detail Code\nAll codes belonging to this group will be deleted.',
            )
          : t('Are you sure you want to delete this Detail Code?'),
      );

      if (!confirmed) return;
      setLoading(true);
      try {
        await commonCodeService.deleteDetailCode({
          intg_cd_val_cntn: row.detailCodeId,
          intg_cd_val_dsp_seq: row.sortOrder,
        });
        setDetailRows((prev) =>
          prev.filter((r) => r.detailCodeId !== row.detailCodeId),
        );
        showSnackbar('success', t('Deleted successfully.'));
      } catch (error) {
        showSnackbar('error', t('Delete failed.'));
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, subRows.length, t],
  );

  const handleDeleteSubDetail = useCallback(
    async (row: any) => {
      if (row._isNew) {
        setSubRows((prev) => prev.filter((r) => r.subCodeId !== row.subCodeId));
        return;
      }
      const confirmed = await showConfirm(
        t('Delete Sub Detail Code'),
        t('Are you sure you want to delete this sub detail code?'),
      );

      if (!confirmed) return;
      setLoading(true);
      try {
        await commonCodeService.deleteSubDetailCode({
          intg_cd_val_sub_cntn: row.subCodeId,
          intg_cd_val_sub_des: row.subCodeName,
          intg_cd_val_sub_dsp_seq: row.sortOrder,
        });
        setSubRows((prev) => prev.filter((r) => r.subCodeId !== row.subCodeId));
        showSnackbar('success', t('Deleted successfully.'));
      } catch (error) {
        showSnackbar('error', t('Delete failed.'));
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar, t],
  );

  // --- Validation & Save Logic ---

  const hasMissingRequiredFields = () => {
    const invalidMaster = masterRows.some(
      (r) =>
        (r._isNew || r._isEdit) &&
        (!r.masterCodeName?.trim() || !r.description?.trim()),
    );
    if (invalidMaster) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Please fill in all required fields in Master Code.'),
      );
      return true;
    }

    const invalidDetail = detailRows.some(
      (r) =>
        (r._isNew || r._isEdit) &&
        (!r.newDetailCodeId?.trim() || !r.detailCodeName?.trim()),
    );
    if (invalidDetail) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Please fill in all required fields in Detail Code.'),
      );
      return true;
    }

    const invalidSub = subRows.some(
      (r) =>
        (r._isNew || r._isEdit) &&
        (!r.newSubCodeId?.trim() || !r.subCodeName?.trim()),
    );
    if (invalidSub) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Please fill in all required fields in Sub Detail Code.'),
      );
      return true;
    }
    return false;
  };

  const handleSaveAction = async () => {
    if (hasMissingRequiredFields()) return;

    const draftMasters = masterRows.filter((r) => r._isNew || r._isEdit);
    const draftDetails = detailRows.filter((r) => r._isNew || r._isEdit);
    const draftSubs = subRows.filter((r) => r._isNew || r._isEdit);

    if (
      draftMasters.length === 0 &&
      draftDetails.length === 0 &&
      draftSubs.length === 0
    )
      return;

    setLoading(true);
    try {
      if (draftMasters.length > 0) {
        await Promise.all(
          draftMasters.map((row) =>
            commonCodeService.creUpdGroupCode({
              intg_cd_id: row.masterCodeId,
              intg_cd_nm: row.masterCodeName,
              intg_cd_des: row.description,
              use_yn: row.status,
              flag: row._isNew ? 'I' : 'U',
            }),
          ),
        );
      }

      if (draftDetails.length > 0) {
        await commonCodeService.creUpdDetailCode(
          draftDetails.map((row) => ({
            intg_cd_id: row.masterCodeId!,
            intg_cd_val_cntn: row._isNew
              ? row.newDetailCodeId
              : row.detailCodeId,
            intg_cd_val_cntn_new: row.newDetailCodeId,
            intg_cd_val_des: row.detailCodeName,
            intg_cd_val_dsp_seq: row.sortOrder!,
            flag: row._isNew ? 'I' : 'U',
          })),
        );
      }

      if (draftSubs.length > 0) {
        await commonCodeService.creUpdSubDetailCode(
          draftSubs.map((row) => ({
            intg_cd_id: row.masterCodeId!,
            intg_cd_val_cntn: row.detailCodeId!,
            intg_cd_val_sub_cntn: row._isNew ? row.newSubCodeId : row.subCodeId,
            intg_cd_val_sub_cntn_new: row.newSubCodeId,
            intg_cd_val_sub_des: row.subCodeName,
            intg_cd_val_sub_dsp_seq: row.sortOrder!,
            flag: row._isNew ? 'I' : 'U',
          })),
        );
      }

      setMasterRows((prev) =>
        prev.map((r) => ({ ...r, _isNew: false, _isEdit: false })),
      );
      setDetailRows((prev) =>
        prev.map((r) => ({ ...r, _isNew: false, _isEdit: false })),
      );
      setSubRows((prev) =>
        prev.map((r) => ({ ...r, _isNew: false, _isEdit: false })),
      );

      showSnackbar('success', t('Saved successfully'));
      if (draftMasters.length > 0) {
        await handleSearch();
      }

      if (draftDetails.length > 0 && selectedMaster?.masterCodeId) {
        await loadDetailCodes(selectedMaster.masterCodeId);
      }

      if (
        draftSubs.length > 0 &&
        selectedMaster?.masterCodeId &&
        selectedDetail?.detailCodeId
      ) {
        await loadSubDetailCodes(
          selectedMaster.masterCodeId,
          selectedDetail.detailCodeId,
        );
      }
    } catch (e) {
      showSnackbar('error', t('Save failed'));
    } finally {
      setLoading(false);
    }
  };

  // --- Change Guard Logic ---

  const confirmUnsavedChanges = async (
    scope: 'ALL' | 'SUB_ONLY' | 'DETAIL' = 'ALL',
  ): Promise<boolean> => {
    const messages: string[] = [];

    if (scope === 'ALL') {
      if (hasEditMaster) messages.push(t('Master Code'));
      if (hasEditDetail) messages.push(t('Detail Code'));
      if (hasEditSub) messages.push(t('Sub Detail Code'));
    }
    if (scope === 'DETAIL') {
      if (hasEditDetail) messages.push(t('Detail Code'));
      if (hasEditSub) messages.push(t('Sub Detail Code'));
    }
    if (scope === 'SUB_ONLY') {
      if (hasEditSub) messages.push(t('Sub Detail Code'));
    }

    if (messages.length === 0) return true;

    return await showConfirm(
      t('Unsaved changes'),
      `${t('You have unsaved changes in:')} ${messages.join(', ')}. ${t('Do you want to continue?')}`,
    );
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      {/* Filter Section */}
      <FilterBar
        confirmUnsaved={() => confirmUnsavedChanges('ALL')}
        onSearch={(data: FilterState) => {
          setFilterState({
            ...data,
            masterCodeStatus:
              data.masterCodeStatus === 'all' ? '' : data.masterCodeStatus,
          });
        }}
        onReset={() => {
          setFilterState({
            masterCodeId: '',
            masterCodeName: '',
            masterCodeStatus: '',
            masterCodeDescription: '',
          });
          setMasterRows([]);
        }}
      />

      {/* Main Grids Section */}
      <Box display="flex" flex={1} gap={1.5} minHeight={0} overflow="hidden">
        {/* Master Table Container */}
        <SectionArea p={1}>
          <Box flex={1} minHeight={0}>
            <MasterTable
              rowData={masterRows}
              onDelete={handleDeleteMaster}
              onRowsChange={setMasterRows}
              onRowSelected={async (row, api) => {
                if (row?.masterCodeId === selectedMaster?.masterCodeId) return;

                const ok = await confirmUnsavedChanges('DETAIL');
                if (!ok) {
                  api.deselectAll();
                  if (lastMasterRef.current) {
                    api.forEachNode((node) => {
                      if (
                        node.data?.masterCodeId ===
                        lastMasterRef.current?.masterCodeId
                      ) {
                        node.setSelected(true);
                      }
                    });
                  }
                  return;
                }
                lastMasterRef.current = row;
                setSelectedMaster(row);
                setDetailRows([]);
                setSubRows([]);

                if (row?.masterCodeId) {
                  loadDetailCodes(row.masterCodeId);
                }
              }}
            />
          </Box>
        </SectionArea>

        {/* Detail and Sub Tables Container */}
        <Box
          flex={1}
          display="flex"
          flexDirection="column"
          gap={1.5}
          minWidth={350}
        >
          {/* Detail Table */}
          <SectionArea p={1}>
            <Box flex={1} minHeight={0}>
              <DetailTable
                rowData={detailRows}
                onDelete={handleDeleteDetail}
                onRowsChange={setDetailRows}
                selectedMasterCodeId={selectedMaster?.masterCodeId}
                masterStatus={selectedMaster?.status}
                onOrderChange={setDetailRows}
                onRowSelected={async (row, api) => {
                  if (row?.detailCodeId === selectedDetail?.detailCodeId)
                    return;

                  const ok = await confirmUnsavedChanges('SUB_ONLY');
                  if (!ok) {
                    api.deselectAll();
                    if (lastDetailRef.current) {
                      api.forEachNode((node) => {
                        if (
                          node.data?.detailCodeId ===
                          lastDetailRef.current?.detailCodeId
                        ) {
                          node.setSelected(true);
                        }
                      });
                    }
                    return;
                  }

                  lastDetailRef.current = row;
                  setSelectedDetail(row);
                  setSubRows([]);

                  if (row?.detailCodeId && selectedMaster?.masterCodeId) {
                    loadSubDetailCodes(
                      selectedMaster.masterCodeId,
                      row.detailCodeId,
                    );
                  }
                }}
              />
            </Box>
          </SectionArea>

          {/* Sub Table */}
          <SectionArea p={1}>
            <Box flex={1} minHeight={0}>
              <SubTable
                rowData={subRows}
                selectedMasterCodeId={selectedMaster?.masterCodeId}
                selectedDetailCodeId={selectedDetail?.detailCodeId}
                masterStatus={selectedMaster?.status}
                onRowsChange={setSubRows}
                onDelete={handleDeleteSubDetail}
                onOrderChange={setSubRows}
              />
            </Box>
          </SectionArea>
        </Box>
      </Box>

      {/* Footer Actions */}
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={!(hasEditMaster || hasEditDetail || hasEditSub) || loading}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
