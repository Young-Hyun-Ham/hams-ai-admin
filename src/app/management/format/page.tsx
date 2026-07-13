'use client';

/* ============================ React & Libraries ============================ */
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';
import { GridApi } from 'ag-grid-community';

/* ============================ Internal Components ============================ */
import FilterBar from './components/FilterBar';
import MasterTable from './components/MasterTable';
import DetailPanel from './components/DetailPanel';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

/* ============================ Services & Utils ============================ */
import { formatService } from '@/lib/api/services/formatService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';
import useAlert from '@/lib/hooks/useAlert';

/* ============================ Types & Constants ============================ */
import {
  FormatRes,
  FilterState,
  FormatMappingItem,
  FormatMappingRequest,
} from '@/lib/types/format';
import { Option } from '@/lib/types/chunk';

/* ============================ Component ============================ */
/**
 * FormatPage
 * Master-detail page for managing format definitions with unsaved-change handling
 */
export default function FormatPage() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm, showAlert } = useAlert();

  /* ============================ Refs ============================ */
  const gridRef = useRef<AgGridReact<FormatRes>>(null);
  const lastSelectedRef = useRef<FormatRes | null>(null);
  const initialRowsRef = useRef<FormatRes[]>([]);

  /* ============================ State ============================ */
  const [loading, setLoading] = useState(false);
  const [masterRows, setMasterRows] = useState<FormatRes[]>([]);
  const [selectedRow, setSelectedRow] = useState<FormatRes | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [mainTypeOptions, setMainTypeOptions] = useState<Option[]>([]);
  const [subTypeMap, setSubTypeMap] = useState<Record<string, Option[]>>({});

  const [filterState, setFilterState] = useState<FilterState>({
    main_type: '',
    sub_type: '',
    search: '',
  });

  /* ============================ Load Common Options ============================ */
  useEffect(() => {
    const loadCommonOptions = async () => {
      setLoading(true);
      try {
        const res = await getCommonOptions('ICD00026');
        if (res) {
          setMainTypeOptions(res.codes ?? []);
          setSubTypeMap(res.sub_codes ?? {});
        }
      } finally {
        setLoading(false);
      }
    };

    loadCommonOptions();
  }, []);

  /* ============================ Data Fetching ============================ */
  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const formatRes = await formatService.getFormatList(
        filterState.main_type || null,
        filterState.sub_type || null,
        filterState.search || null,
        null,
        null,
        null,
      );

      const rows =
        (formatRes.items ?? []).map((r) => ({
          ...r,
          _isNew: false,
          _isEdit: false,
        })) || [];

      setMasterRows(rows);
      initialRowsRef.current = rows;
    } catch (error) {
      console.error('Search failed', error);
      setMasterRows([]);
    } finally {
      setLoading(false);
    }
  }, [filterState]);

  /* ============================ Initial Load ============================ */
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  /* ============================ Unsaved Change Confirmation ============================ */
  const confirmUnsavedChanges = useCallback(async (): Promise<boolean> => {
    const hasChanges = masterRows.some((r) => r._isEdit || r._isNew);
    if (!hasChanges) return true;

    return showConfirm(
      t('Unsaved Changes'),
      t('You have unsaved changes. Do you want to discard them?'),
    );
  }, [masterRows, showConfirm, t]);

  /* ============================ Detail Change Handling ============================ */
  const handleDetailChange = useCallback((field: string, value: string) => {
    setSelectedRow((prev) => {
      if (!prev || (prev as any)[field] === value) return prev;

      const updatedRow = {
        ...prev,
        [field]: value,
        _isEdit: prev._isNew ? false : true,
      };

      setMasterRows((rows) =>
        rows.map((row) =>
          row.temp_id === updatedRow.temp_id ? updatedRow : row,
        ),
      );

      return updatedRow;
    });
  }, []);

  /* ============================ Save Handling ============================ */
  const handleSaveAction = async () => {
    const createRows = masterRows.filter((r) => r._isNew);
    const updateRows = masterRows.filter((r) => r._isEdit && !r._isNew);

    if (!createRows.length && !updateRows.length) return;

    const invalidRow = [...createRows, ...updateRows].find(
      (r) =>
        !r.temp_tp_cd ||
        !r.temp_tp_dtl_cd ||
        !r.temp_nm ||
        !r.temp_json_fmt_meta ||
        !r.temp_html_cntn,
    );
    if (invalidRow) {
      showAlert(
        'error',
        'Missing required fields',
        t('Please fill in all required fields'),
      );
      return;
    }

    setLoading(true);
    try {
      const payload: FormatMappingRequest = {
        creates: createRows.map<FormatMappingItem>((row) => ({
          temp_tp_cd: row.temp_tp_cd,
          temp_tp_dtl_cd: row.temp_tp_dtl_cd,
          temp_nm: row.temp_nm,
          temp_json_fmt_meta: row.temp_json_fmt_meta ?? '',
          temp_html_cntn: row.temp_html_cntn ?? '',
          temp_des: row.temp_des ?? '',
          temp_prvw_cntn: row.temp_prvw_cntn ?? '',
        })),
        updates: updateRows.map<FormatMappingItem>((row) => ({
          temp_id: row.temp_id,
          temp_tp_cd: row.temp_tp_cd,
          temp_tp_dtl_cd: row.temp_tp_dtl_cd,
          temp_nm: row.temp_nm,
          temp_json_fmt_meta: row.temp_json_fmt_meta ?? '',
          temp_html_cntn: row.temp_html_cntn ?? '',
          temp_des: row.temp_des ?? '',
          temp_prvw_cntn: row.temp_prvw_cntn ?? '',
          use_yn: row.use_yn,
        })),
        deletes: [],
      };

      await formatService.batchFormat(payload);
      showSnackbar('success', t('Format information saved successfully.'));
      await handleSearch();
    } catch (error) {
      console.error(error);
      showSnackbar('error', t('Save failed'));
    } finally {
      setLoading(false);
    }
  };

  /* ============================ Delete Handling ============================ */
  const handleDeleteRow = useCallback(
    async (row: FormatRes) => {
      if (row._isNew) {
        setMasterRows((rows) => rows.filter((r) => r !== row));
        if (selectedRow?.temp_id === row.temp_id) setSelectedRow(null);
        return;
      }

      const confirmed = await showConfirm(
        t('Delete Format'),
        t('Are you sure you want to delete this format?'),
      );
      if (!confirmed) return;

      setLoading(true);
      try {
        await formatService.batchFormat({
          creates: [],
          updates: [],
          deletes: [row.temp_id],
        });

        setMasterRows((rows) => rows.filter((r) => r.temp_id !== row.temp_id));

        if (selectedRow?.temp_id === row.temp_id) setSelectedRow(null);
        showSnackbar('success', t('Format deleted successfully'));
      } catch (error) {
        console.error(error);
        showSnackbar('error', t('Delete failed.'));
      } finally {
        setLoading(false);
      }
    },
    [selectedRow, showConfirm, showSnackbar, t],
  );

  /* ============================ Row Selection Handling ============================ */
  const handleRowSelected = async (newRow: FormatRes | null, api: GridApi) => {
    if (!newRow || selectedRow?.temp_id === newRow.temp_id) return;

    if (selectedRow?._isEdit || selectedRow?._isNew) {
      const ok = await confirmUnsavedChanges();
      if (!ok) {
        api.deselectAll();
        if (lastSelectedRef.current) {
          api.forEachNode((node) => {
            if (node.data?.temp_id === lastSelectedRef.current?.temp_id) {
              node.setSelected(true);
            }
          });
        }
        return;
      }
      setMasterRows(initialRowsRef.current);
    }

    lastSelectedRef.current = newRow;
    setSelectedRow(newRow);
  };

  /* ============================ Unsaved State Tracking ============================ */
  useEffect(() => {
    setHasUnsavedChanges(masterRows.some((r) => r._isNew || r._isEdit));
  }, [masterRows]);

  /* ============================ Render ============================ */
  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      <FilterBar
        setData={setFilterState}
        mainTypeOptions={mainTypeOptions}
        subTypeMap={subTypeMap}
        setLoading={setLoading}
        confirmUnsaved={confirmUnsavedChanges}
        onSearch={(data) => {
          setFilterState({
            main_type: data.main_type === 'all' ? '' : data.main_type,
            sub_type: data.sub_type === 'all' ? '' : data.sub_type,
            search: data.search ?? '',
          });
          lastSelectedRef.current = null;
          gridRef.current?.api.deselectAll();
          setSelectedRow(null);
        }}
        onReset={() => {
          setFilterState({ main_type: '', sub_type: '', search: '' });
          setSelectedRow(null);
          lastSelectedRef.current = null;
          gridRef.current?.api.deselectAll();
        }}
      />

      <Box display="flex" flex={1} gap={1.5} minHeight={0} overflow="hidden">
        <SectionArea flex={6}>
          <MasterTable
            gridRef={gridRef}
            rowData={masterRows}
            mainTypeOptions={mainTypeOptions}
            subTypeMap={subTypeMap}
            onRowsChange={setMasterRows}
            onRowSelected={handleRowSelected}
            onRowDelete={handleDeleteRow}
          />
        </SectionArea>
        <SectionArea flex={4}>
          <DetailPanel
            dataSelected={selectedRow}
            mainTypeOptions={mainTypeOptions}
            subTypeMap={subTypeMap}
            onDetailChange={handleDetailChange}
          />
        </SectionArea>
      </Box>

      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={!hasUnsavedChanges}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
