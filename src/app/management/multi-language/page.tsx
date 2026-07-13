'use client';

import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import { Button } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { useTranslation } from 'react-i18next';

import FilterBar from './components/FilterBar';
import KeyTable, { KeyItem } from './components/KeyTable';
import DetailPanel from './components/DetailPanel';

import { FilterState, TranslationRes, Option } from '@/lib/types/language';
import { languageService } from '@/lib/api/services/languageService';
import useAlert from '@/lib/hooks/useAlert';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

/* ============================== Utils ============================== */

const mapApiDataToKeyItem = (apiResponse: any): KeyItem[] => {
  if (!apiResponse || !apiResponse.datas) return [];

  return apiResponse.datas.map((item: any) => {
    const keyItem: KeyItem = {
      id: item.mst.key_nm,
      status: 'Saved',
      keyName: item.mst.key_nm,
      languages_summary: item.mst.lang_nm,
      lastModified: item.mst.upd_dt,
    };

    item.dtl.forEach((dtl: any) => {
      keyItem[dtl.lang] = dtl.value;
    });

    return keyItem;
  });
};

const mapKeyItemToApiData = (
  items: KeyItem[],
  languageOptions: Option[],
): TranslationRes[] => {
  const validLangCodes = languageOptions
    .map((opt) => opt.value)
    .filter((code) => code !== 'all');

  const result: TranslationRes[] = [];

  items.forEach((item) => {
    validLangCodes.forEach((langCode) => {
      if (item[langCode] !== undefined) {
        result.push({
          key_name: item.keyName,
          lang: langCode,
          value: item[langCode],
        });
      }
    });
  });

  return result;
};

/* ============================== Page ============================== */

export default function Page() {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<KeyItem>>(null);
  const isSelectingRef = useRef(false);

  const { showSnackbar, showAlert, showConfirm } = useAlert();

  /* ============================== State ============================== */

  const [loading, setLoading] = useState(false);

  const [rowData, setRowData] = useState<KeyItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedRow, setSelectedRow] = useState<KeyItem | null>(null);

  const [filterState, setFilterState] = useState<FilterState>({
    language: 'all',
    search: '',
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });

  const [allLanguageOptions, setAllLanguageOptions] = useState<Option[]>([]);

  /* ============================== Effects ============================== */

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const res = await languageService.getLanguage('Y');

        const mapped = res.map((x: any) => {
          const name = x.lang_nm
            ? x.lang_nm.charAt(0).toUpperCase() + x.lang_nm.slice(1)
            : '';
          const code = x.lang ? x.lang.toUpperCase() : '';

          return {
            label: `${name} (${code})`,
            value: x.lang,
          };
        });

        setAllLanguageOptions([{ label: 'All', value: 'all' }, ...mapped]);
      } catch (error) {
        console.error('Error fetching languages:', error);
        setAllLanguageOptions([]);
      }
    };

    fetchLanguages();
  }, []);

  /* ============================== Derived State ============================== */

  const activeLanguages = useMemo(() => {
    if (filterState.language.includes('all')) return allLanguageOptions;

    return allLanguageOptions.filter((opt) =>
      filterState.language.includes(opt.value),
    );
  }, [filterState.language, allLanguageOptions]);

  const hasDraftRows = useMemo(
    () => rowData.some((row) => row.status === 'Draft'),
    [rowData],
  );

  /* ============================== Guards ============================== */

  const unsaveGuard = useCallback(async () => {
    if (!hasDraftRows) return true;

    return showConfirm(
      'Unsaved Changes',
      'You have unsaved changes. Do you want to continue?',
    );
  }, [hasDraftRows, showConfirm]);

  /* ============================== Data Fetch ============================== */

  const handleSearch = useCallback(async () => {
    setLoading(true);

    const langToFilter = filterState.language.includes('all')
      ? null
      : filterState.language;

    const skip = (pagination.page - 1) * pagination.pageSize;
    const limit = pagination.pageSize;

    try {
      const response = await languageService.getTranslations(
        langToFilter,
        filterState.search,
        skip,
        limit,
      );

      const mappedData = mapApiDataToKeyItem(response);

      setRowData(mappedData);
      setTotalCount(response.total);

      if (selectedRow) {
        const stillExists = mappedData.some((row) => row.id === selectedRow.id);
        if (!stillExists) setSelectedRow(null);
      }
    } catch (error) {
      console.error('Error fetching translations:', error);
      setRowData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [filterState, pagination]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  /* ============================== Handlers ============================== */

  const handleDetailChange = useCallback(
    (field: string, value: string) => {
      if (!selectedRow) return;

      const updatedRow = {
        ...selectedRow,
        [field]: value,
        status: 'Draft',
      };

      setSelectedRow(updatedRow);
      setRowData((prev) =>
        prev.map((row) => (row.id === updatedRow.id ? updatedRow : row)),
      );
    },
    [selectedRow],
  );

  const handleAddKey = useCallback(() => {
    const newRow: KeyItem = {
      id: `NEW_${Date.now()}`,
      status: 'Draft',
      keyName: '',
      languages_summary: '',
      lastModified: new Date().toISOString().split('T')[0],
    };

    setRowData((prev) => [newRow, ...prev]);
    setSelectedRow(newRow);
    setTimeout(() => {
      const api = gridRef.current?.api;
      if (!api) return;

      const node = api.getRowNode(newRow.id);
      if (node) {
        api.deselectAll();
        node.setSelected(true, true);
        api.ensureIndexVisible(node.rowIndex ?? 0, 'top');
      }
    });
  }, []);

  const handleDelete = useCallback(
    async (row: KeyItem) => {
      if (row.status === 'Draft') {
        setRowData((prev) => prev.filter((r) => r.id !== row.id));
        gridRef.current?.api.applyTransaction({ remove: [row] });
        return;
      }

      const confirmed = await showConfirm(
        'Delete Language',
        'Are you sure you want to delete this language?',
      );
      if (!confirmed) return;

      setLoading(true);

      try {
        await languageService.deleteTranslations([row.keyName]);
        setRowData((prev) => prev.filter((r) => r.id !== row.id));
        gridRef.current?.api.applyTransaction({ remove: [row] });

        showSnackbar('success', 'Language deleted successfully.');
        await handleSearch();
      } catch (error) {
        showSnackbar('error', 'Failed to delete language.');
        console.error('Failed to delete language', error);
      } finally {
        setLoading(false);
      }
    },
    [showConfirm, showSnackbar],
  );

  const handleSaveAction = async () => {
    const rowsToSave = rowData.filter((r) => r.status === 'Draft');

    if (!rowsToSave.length) {
      await showAlert('info', 'No changes', 'There are no changes to save.');
      return;
    }

    const invalidRow = rowsToSave.find((r) => !r.keyName || !r.keyName.trim());
    if (invalidRow) {
      await showAlert(
        'error',
        'Missing required fields',
        'Please fill in all required fields.',
      );
      return;
    }

    setLoading(true);

    try {
      const payload = mapKeyItemToApiData(rowsToSave, allLanguageOptions);

      await languageService.saveTranslations(payload);

      setRowData((prev) =>
        prev.map((row) =>
          row.status === 'Draft' ? { ...row, status: 'Saved' } : row,
        ),
      );

      if (selectedRow?.status === 'Draft') {
        setSelectedRow({ ...selectedRow, status: 'Saved' });
      }

      showSnackbar('success', 'Main key saved successfully.');
      await handleSearch();
    } catch (err) {
      showSnackbar('error', 'Failed to save main key.');
      console.error('Failed to save main key: ', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExcelImport = useCallback((rows: KeyItem[]) => {
    setRowData((prev) => [...rows, ...prev]);
    setTotalCount((prev) => prev + rows.length);
  }, []);

  /* ============================== Render ============================== */

  return (
    <Box display="flex" flexDirection="column" height="100%" sx={{ gap: 1.5 }}>
      <AppLoadingOverlay loading={loading} />

      <FilterBar
        confirmUnsaved={unsaveGuard}
        setData={(data) => {
          setFilterState(data);
          setPagination((prev) => ({ ...prev, page: 1 }));
        }}
        setLoading={setLoading}
        languageOptions={[
          { label: 'All', value: 'all' },
          ...allLanguageOptions,
        ]}
        onSearch={(data) => {
          setFilterState({
            language: data.language === 'all' ? '' : data.language,
            search: data.search ?? '',
          });
          gridRef.current?.api.deselectAll();
          setSelectedRow(null);
        }}
        onReset={() => {
          setFilterState({ language: '', search: '' });
          setSelectedRow(null);
          gridRef.current?.api.deselectAll();
        }}
      />

      <Box display="flex" flex={1} gap={1.5} minHeight={0}>
        <SectionArea flex={6} p={1}>
          <KeyTable
            gridRef={gridRef}
            rowData={rowData}
            selectedLanguageCodes={allLanguageOptions.map((l) => l.value)}
            totalCount={totalCount}
            pagination={pagination}
            onPaginationChange={(page, pageSize) =>
              setPagination((prev) =>
                prev.page === page && prev.pageSize === pageSize
                  ? prev
                  : { page, pageSize },
              )
            }
            onRowSelected={(row) => {
              if (!row || selectedRow?.id === row.id) return;
              if (isSelectingRef.current) return;

              isSelectingRef.current = true;
              setSelectedRow(row);
              isSelectingRef.current = false;
            }}
            onDelete={handleDelete}
            onAddKey={handleAddKey}
            onExcelImport={handleExcelImport}
          />
        </SectionArea>

        <SectionArea flex={4} p={1}>
          <DetailPanel
            dataSelected={selectedRow}
            activeLanguages={allLanguageOptions}
            onDetailChange={handleDetailChange}
          />
        </SectionArea>
      </Box>

      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={!hasDraftRows || loading}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
