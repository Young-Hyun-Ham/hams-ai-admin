'use client';

/* ============================ React & Libraries ============================ */
import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from 'react';
import Box from '@mui/material/Box';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CellValueChangedEvent, GridApi } from 'ag-grid-community';

/* ============================ Internal Components ============================ */
import FilterBar from './components/FilterBar';
import DetailPanel from './components/DetailPanel';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

/* ============================ Services & Utils ============================ */
import { dataService } from '@/lib/api/services/dataService';
import useAlert from '@/lib/hooks/useAlert';

/* ============================ Types ============================ */
import {
  FilterState,
  DataColRes,
  DataItemRes,
  StructureRes,
} from '@/lib/types/data';
import DataTable from './components/DataTable';
import { AgGridReact } from 'ag-grid-react';
import { Option } from '@/lib/types/chunk';
import { chunkService } from '@/lib/api/services/chunkService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';

type LookupMap = Record<string, string>;

type DynamicCol = {
  id: string;
  name: string;
  required: string;
};

type ProgramOption = {
  value: string;
  label: string;
};

type ProgramInfo = {
  strm_cd: string;
  mod_cd: string;
  pgm_nm: string;
  pgm_tcd: string;
};

export default function Page() {
  const { t } = useTranslation();
  const { showSnackbar, showConfirm, showAlert } = useAlert();

  const [streamOptions, setStreamOptions] = useState<Option[]>([]);
  const [moduleOptionsMap, setModuleOptionsMap] = useState<Option[]>([]);

  /* ============================ Refs ============================ */
  const gridRef = useRef<AgGridReact<DataItemRes>>(null);
  const lastSelectedRef = useRef<DataItemRes | null>(null);
  const initialRowsRef = useRef<DataItemRes[]>([]);

  /* ============================ State ============================ */
  const [loading, setLoading] = useState(false);
  const [masterRows, setMasterRows] = useState<DataItemRes[]>([]);
  const [selectedRow, setSelectedRow] = useState<DataItemRes | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Filter & Options State
  const [filterState, setFilterState] = useState<FilterState | null>(null);
  const [lastStructure, setLastStructure] = useState<StructureRes | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 15 });

  // Dynamic Logic State
  const [dynamicCols, setDynamicCols] = useState<DynamicCol[]>([]);
  const [rawColDefs, setRawColDefs] = useState<DataColRes[]>([]);
  const [hasTAT, setHasTAT] = useState(false);

  // Program Options
  const [programOptions, setProgramOptions] = useState<ProgramOption[]>([]);
  const [programInfoMap, setProgramInfoMap] = useState<
    Record<string, ProgramInfo>
  >({});

  /* ============================ Load Options ============================ */
  const fetchAllStreamAndModule = useCallback(async () => {
    try {
      /* ================= Stream ================= */
      const streams = await chunkService.getConstant('ICD00005');

      const streamOptions: Option[] = streams.map((s: any) => ({
        value: s.intg_cd_val_cntn,
        label: s.intg_cd_val_des,
      }));

      /* ================= Module ================= */
      const modules = await commonCodeService.getSubDetailCodeList(
        'ICD00005',
        '',
      );

      /**
       * moduleOptionsMap = {
       *   STREAM_CD: [ {value, label}, ... ]
       * }
       */

      const moduleOptions: Option[] = modules.map((item: any) => ({
        value: item.intg_cd_val_sub_cntn,
        label: item.intg_cd_val_sub_des,
      }));

      setStreamOptions(streamOptions);
      setModuleOptionsMap(moduleOptions);
    } catch (e) {
      console.error('Load stream/module master failed', e);
    }
  }, []);

  const fetchAllPrograms = useCallback(async () => {
    try {
      const raw = await dataService.getProgramList('', '');
      const res = (raw ?? []) as Array<{
        pgm_id: string;
        strm_cd: string;
        mod_cd: string;
        pgm_nm: string;
        pgm_tcd: string;
      }>;

      const options: ProgramOption[] = [];
      const infoMap: Record<string, ProgramInfo> = {};

      res?.forEach((p: any) => {
        options.push({
          value: p.pgm_id,
          label: p.pgm_id,
        });

        infoMap[p.pgm_id] = {
          strm_cd: p.strm_cd,
          mod_cd: p.mod_cd,
          pgm_nm: p.pgm_nm,
          pgm_tcd: p.pgm_tcd,
        };
      });
      setProgramOptions(options);
      setProgramInfoMap(infoMap);
    } catch (e) {
      console.error('Fetch all programs failed', e);
    }
  }, []);

  useEffect(() => {
    fetchAllPrograms();
    fetchAllStreamAndModule();
  }, [fetchAllPrograms, fetchAllStreamAndModule]);

  /* ============================ Data Fetching ============================ */
  const handleSearch = useCallback(
    async (
      filter: FilterState,
      structure?: StructureRes,
      page = 1,
      pageSize = pagination.pageSize,
    ) => {
      setLoading(true);
      try {
        setFilterState(filter);
        setLastStructure(structure ?? null);

        const skip = (page - 1) * pageSize;
        const limit = pageSize;

        const res = await dataService.getDataList(
          filter.stream,
          filter.module,
          filter.pageTitle,
          filter.structureType,
          filter.search,
          skip,
          limit,
        );

        setTotalCount(res.total || 0);
        setDynamicCols([]);

        // Detect TAT
        const rawCols: DataColRes[] = res.datas_col ?? [];
        const containTAT = rawCols.some((c) => c.ui_compo_cd === 'TAT');
        setHasTAT(containTAT);

        // Process Rows & Add Flags
        const normalizedRows = (res.datas ?? []).map((r, idx) => ({
          ...r,
          id: r.struc_enty_id ? `${r.struc_enty_id}_${idx}` : `row_${idx}`,
          _isNew: false,
          _isEdit: false,
        }));

        setMasterRows(normalizedRows);
        initialRowsRef.current = normalizedRows;

        // Dynamic Columns Logic
        if (containTAT && normalizedRows.length > 0) {
          const uiConfigMap = new Map<string, DataColRes>();
          rawCols.forEach((col) => {
            uiConfigMap.set(col.attr_col_nm.toLowerCase(), col);
          });
          setRawColDefs(Array.from(uiConfigMap.values()));

          // Auto select first row if available
          requestAnimationFrame(() => {
            const api = gridRef.current?.api;
            if (!api || !normalizedRows.length) return;

            const firstRow = normalizedRows[0];

            api.forEachNode((node) => {
              if (node.data?.id === firstRow.id) {
                node.setSelected(true);
              }
            });

            api.refreshCells({
              columns: ['row_selected'],
              force: true,
            });
          });
        } else {
          const dynCols: DynamicCol[] = rawCols.map((c) => ({
            id: c.attr_col_nm.toLowerCase(),
            name: c.attr_lab_nm,
            required: c.attr_rqrd_yn,
            ui_compo_cd: c.ui_compo_cd,
          }));
          setDynamicCols(dynCols);
          setSelectedRow(null);
        }

        setPagination({ page, pageSize });
      } catch (error) {
        console.error('Search failed', error);
        setMasterRows([]);
        setSelectedRow(null);
      } finally {
        setLoading(false);
      }
    },
    [pagination.pageSize],
  );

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
  const handleDetailChange = useCallback(
    (field: string, value: string) => {
      setSelectedRow((prev) => {
        if (!prev || (prev as any)[field] === value) return prev;

        const updatedRow = {
          ...prev,
          [field]: value,
          _isEdit: prev._isNew ? false : true,
        };

        if (field === 'pgm_id' && programInfoMap[value]) {
          const info = programInfoMap[value];
          updatedRow.strm_cd = info.strm_cd;
          updatedRow.mod_cd = info.mod_cd;
          updatedRow.pgm_nm_display = info.pgm_nm;
        }

        setMasterRows((rows) =>
          rows.map((row) => (row.id === updatedRow.id ? updatedRow : row)),
        );

        return updatedRow;
      });
    },
    [programInfoMap],
  );

  const handleCellValueChanged = useCallback(
    (event: CellValueChangedEvent) => {
      const { colDef, data, newValue, oldValue, api } = event;

      if (newValue === oldValue) return;

      const updatedRow: DataItemRes = {
        ...data,
        _isEdit: data._isNew ? false : true,
      };

      if (colDef.field === 'pgm_id') {
        const programInfo = programInfoMap[newValue];
        if (!programInfo) return;

        updatedRow.pgm_id = newValue;
        updatedRow.strm_cd = programInfo.strm_cd;
        updatedRow.mod_cd = programInfo.mod_cd;
        updatedRow.pgm_nm_display = programInfo.pgm_nm;
      } else {
        (updatedRow as any)[colDef.field!] = newValue;
      }
      setMasterRows((rows) =>
        rows.map((r) => (r.id === updatedRow.id ? updatedRow : r)),
      );

      api.applyTransaction({
        update: [updatedRow],
      });

      if (selectedRow?.id === updatedRow.id) {
        setSelectedRow(updatedRow);
      }
    },
    [programInfoMap, selectedRow],
  );

  const requiredDynamicFields = useMemo(() => {
    const map = new Map<string, string>(); // field -> label
    dynamicCols.forEach((c) => {
      if (c.required === 'Y') {
        map.set(c.id, c.name);
      }
    });
    return map;
  }, [dynamicCols]);

  /* ============================ Save Handling ============================ */
  const handleSaveAction = async () => {
    const rowsToSave = masterRows.filter((r) => r._isNew || r._isEdit);
    if (!rowsToSave.length) return;

    /* ===== Program required ===== */
    if (rowsToSave.some((r) => !r.pgm_id)) {
      showAlert(
        'error',
        t('Missing required fields'),
        t('Program is required'),
      );
      return;
    }

    /* ===== Dynamic required (FAST) ===== */
    const invalid = rowsToSave.find((row) =>
      Array.from(requiredDynamicFields.keys()).some((field) => {
        const v = (row as any)[field];
        return v === null || v === undefined || v === '';
      }),
    );

    if (invalid) {
      const field = Array.from(requiredDynamicFields.keys()).find((f) => {
        const v = (invalid as any)[f];
        return v === null || v === undefined || v === '';
      })!;
      showAlert(
        'error',
        t('Missing required fields'),
        t('{{field}} is required', {
          field: requiredDynamicFields.get(field),
        }),
      );
      return;
    }

    /* ===== Save ===== */
    setLoading(true);
    try {
      const payload = rowsToSave.map(
        ({ id, _isNew, _isEdit, ...rest }) => rest,
      );
      await dataService.creUpdDataList(payload);
      showSnackbar('success', t('Data saved successfully.'));
      if (filterState) {
        await handleSearch(
          filterState,
          lastStructure ?? undefined,
          pagination.page,
        );
      }
    } catch (e) {
      showSnackbar('error', t('Data save failed.'));
    } finally {
      setLoading(false);
    }
  };

  /* ============================ Delete Handling ============================ */
  const handleDeleteRow = useCallback(
    async (row: DataItemRes) => {
      if (row._isNew) {
        setMasterRows((rows) => rows.filter((r) => r.id !== row.id));
        if (selectedRow?.id === row.id) setSelectedRow(null);
        return;
      }

      const confirmed = await showConfirm(
        t('Delete Item'),
        t('Are you sure you want to delete this item?'),
      );
      if (!confirmed) return;

      setLoading(true);
      try {
        await dataService.deleteDataList(row.struc_enty_id, row.struc_enty_seq);

        setMasterRows((rows) => rows.filter((r) => r.id !== row.id));

        if (selectedRow?.id === row.id) setSelectedRow(null);
        showSnackbar('success', t('The data has been deleted'));
      } catch (error) {
        console.error(error);
        showSnackbar('error', t('Failed to delete item.'));
      } finally {
        setLoading(false);
      }
    },
    [selectedRow, showConfirm, showSnackbar, t],
  );

  /* ============================ Row Selection Handling ============================ */
  const handleRowSelected = async (
    newRow: DataItemRes | null,
    api: GridApi,
  ) => {
    if (!newRow || selectedRow?.id === newRow.id) return;

    if (selectedRow?._isEdit || selectedRow?._isNew) {
      const ok = await confirmUnsavedChanges();
      if (!ok) {
        // Revert UI selection
        if (api && api.deselectAll) {
          api.deselectAll();
          if (lastSelectedRef.current) {
            api.forEachNode((node) => {
              if (node.data?.id === lastSelectedRef.current?.id) {
                node.setSelected(true);
              }
            });
          }
        }
        return;
      }
      // Revert data if discarded
      setMasterRows(initialRowsRef.current);
    }

    lastSelectedRef.current = newRow;
    setSelectedRow(newRow);
  };

  /* ============================ Add New Row Handling ============================ */
  const handleAddRow = () => {
    const newRow: DataItemRes = {
      id: `new_${Date.now()}`,
      _isNew: true,
      strm_cd: '',
      mod_cd: '',
      pgm_id: '',
      pgm_nm_display: '',
      struc_enty_id: '',
      struc_defn_id: lastStructure?.id ?? '',
      struc_defn_cd: lastStructure?.type_code ?? '',
      struc_enty_seq: 0,
      _isEdit: false,
    };

    setMasterRows((prev) => [newRow, ...prev]);
    setSelectedRow(newRow);
    lastSelectedRef.current = newRow;

    requestAnimationFrame(() => {
      const api = gridRef.current?.api;
      if (!api) return;

      api.forEachNode((node) => {
        if (node.data?.id === newRow.id) {
          node.setSelected(true);
        }
      });

      api.refreshCells({
        columns: ['row_selected'],
        force: true,
      });
    });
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
        setLoading={setLoading}
        setData={() => {}} // Legacy prop
        onSearch={(filter, structure) => {
          if (!confirmUnsavedChanges()) return Promise.resolve();
          setPagination({ page: 1, pageSize: pagination.pageSize });
          return handleSearch(filter, structure, 1);
        }}
      />

      <Box display="flex" flex={1} gap={1.5} minHeight={0} overflow="hidden">
        <SectionArea flex={6}>
          <DataTable
            gridRef={gridRef}
            rowData={masterRows}
            dynamicColLst={dynamicCols}
            totalCount={totalCount}
            pagination={pagination}
            programOptions={programOptions}
            programInfoMap={programInfoMap}
            streamOptions={streamOptions}
            moduleOptionsMap={moduleOptionsMap}
            onCellValueChanged={handleCellValueChanged}
            onRowSelected={(id) => {
              const row = masterRows.find((r) => r.id === id) || null;
              const api = gridRef.current?.api;
              if (!api) return;

              handleRowSelected(row, api);
            }}
            onDelete={handleDeleteRow}
            onAddKey={handleAddRow}
            onPaginationChange={(page, pageSize) => {
              if (hasUnsavedChanges) {
                showConfirm(t('Unsaved Changes'), t('Discard changes?')).then(
                  (ok) => {
                    if (ok) {
                      setMasterRows(initialRowsRef.current); // reset
                      if (filterState)
                        handleSearch(
                          filterState,
                          lastStructure ?? undefined,
                          page,
                          pageSize,
                        );
                    }
                  },
                );
              } else {
                if (filterState)
                  handleSearch(
                    filterState,
                    lastStructure ?? undefined,
                    page,
                    pageSize,
                  );
              }
            }}
          />
        </SectionArea>

        {hasTAT && (
          <SectionArea flex={4}>
            <DetailPanel
              dataSelected={selectedRow}
              rawColDefs={rawColDefs}
              detailInputs={selectedRow as any} // Direct mapping now
              onDetailChange={handleDetailChange}
              onFocus={() => {
                // Optional: Stop grid editing if active
                //gridRef.current?.stopEditing?.();
              }}
            />
          </SectionArea>
        )}
      </Box>

      <FooterArea>
        <Button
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
