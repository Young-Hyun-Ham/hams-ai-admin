'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';

// Material UI Imports
import { Box, Button, Typography, Grid } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

// Internal Components
import CategorySidebar from './components/CategorySidebar';
import ChunkDetailDialog from './components/ChunkDetailDialog';
import FilterBar from './components/FIlterBar';
import CodeChunkTable from './components/CodeChunkTable';

import SectionArea from '@/components/common/SectionArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import FooterArea from '@/components/common/FooterArea';

// Services & Utils
import { codeChunkService } from '@/lib/api/services/codeChunkService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';
import useAlert from '@/lib/hooks/useAlert';

// Types
import { SearchChunkRow } from '@/lib/types/apiAgent';
import { CodeChunk, FilterState } from '@/lib/types/codeChunk';
import { Option } from '@/lib/types/commonCode';

const getAllOptionsFromMap = (map: Record<string, Option[]>): Option[] => {
  const seen = new Set<string>();
  const result: Option[] = [];
  Object.values(map).forEach((options) => {
    options.forEach((opt) => {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        result.push(opt);
      }
    });
  });
  return result;
};

/**
 * CodeChunkManagement Component
 * Main page for managing and viewing code chunks, categories, and their details.
 */
export default function CodeChunkManagement() {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();
  const router = useRouter();

  /* ============================ State Management ============================ */

  // Data States
  const [rowData, setRowData] = useState<CodeChunk[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<Option[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  // UI & Loading States
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState<CodeChunk | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Filter & Search States
  const [filterState, setFilterState] = useState<FilterState>({
    codeType: '',
    codeValue: '',
    table: '',
    search: '',
  });
  const [statusOptions, setStatusOptions] = useState<Option[]>([]);
  const [useCodeTypeOptions, setUseCodeTypeOptions] = useState<Option[]>([]);
  const [useCodeValueOptions, setUseCodeValueOptions] = useState<Option[]>([]);
  const [useTableOptions, setUseTableOptions] = useState<Option[]>([]);
  const [tableMap, setTableMap] = useState<Record<string, Option[]>>({});
  const [codeValuesMap, setCodeValuesMap] = useState<Record<string, Option[]>>(
    {},
  );

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });

  /* ============================ Data Fetching Functions ============================ */

  /**
   * Loads initial category list from common codes
   */
  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const res = await getCommonOptions('ICD00005');
        if (res) {
          const categoryList = (res.sub_codes.MDM ?? []).map((c: any) => ({
            label: c.label?.trim(),
            value: c.value?.trim(),
          }));

          if (categoryList.length > 0) {
            setCategories(categoryList);
            setSelectedCategory(categoryList[0].value);
          }
        }
      } finally {
        setLoading(false);
      }
    };
    loadCategories();
  }, []);

  /**
   * Loads status options for the grid
   */
  useEffect(() => {
    const loadStatusOptions = async () => {
      setLoading(true);
      try {
        const res = await getCommonOptions('ICD00008');
        if (res) {
          const options: Option[] = (res.codes ?? []).map((c: any) => ({
            label: c.label,
            value: c.value,
            code: c.value,
          }));
          setStatusOptions(options);
        }
      } finally {
        setLoading(false);
      }
    };
    loadStatusOptions();
  }, []);

  /**
   * Loads search filter options based on the selected category
   */
  useEffect(() => {
    const loadSearchOptions = async () => {
      if (!selectedCategory) return;

      setLoading(true);
      try {
        const res = await codeChunkService.getSearchOptions(selectedCategory);
        if (res) {
          setUseCodeTypeOptions(res.code_types ?? []);

          const map: Record<string, Option[]> = {};
          Object.entries(res.table ?? {}).forEach(([key, value]) => {
            map[key] = (value as any[]).map((v) => ({
              label: v.label,
              value: v.value,
            }));
          });

          const cvMap: Record<string, Option[]> = {};
          Object.entries(res.code_values ?? {}).forEach(([key, value]) => {
            cvMap[key] = (value as any[]).map((v) => ({
              label: v.label,
              value: v.value,
            }));
          });

          setTableMap(map);
          setCodeValuesMap(cvMap);

          setUseTableOptions(getAllOptionsFromMap(map));
          setUseCodeValueOptions(getAllOptionsFromMap(cvMap));
        }
      } finally {
        setLoading(false);
      }
    };
    loadSearchOptions();
  }, [selectedCategory]);

  /**
   * Fetches the list of code chunks based on current filters and pagination
   */
  const fetchChunks = useCallback(async () => {
    if (!selectedCategory) return;
    setLoading(true);
    try {
      const skip = (pagination.page - 1) * pagination.pageSize;
      const limit = pagination.pageSize;

      const codeChunkRes = await codeChunkService.getCodeChunkList(
        filterState.codeType || null,
        filterState.codeValue || null,
        filterState.table || null,
        selectedCategory || null,
        filterState.search || null,
        null,
        skip,
        limit,
      );

      const codeChunkItems = (codeChunkRes.items ?? []).map((item: any) => ({
        ...item,
        chnk_sts_cd: item.chnk_sts_cd?.trim(),
        cd_val_id: item.cd_val_id?.trim()?.slice(0, 2),
      }));

      setRowData(codeChunkItems);
      setTotalCount(codeChunkRes.total);
    } catch (err) {
      showSnackbar('error', t('Failed to load chunk') + err);
      setRowData([]);
    } finally {
      setLoading(false);
    }
  }, [filterState, selectedCategory, pagination, t, showSnackbar]);

  useEffect(() => {
    fetchChunks();
  }, [fetchChunks]);

  /* ============================ Event Handlers ============================ */

  const handleCodeTypeChange = (codeType: string) => {
    if (codeType === 'all') {
      setUseTableOptions(getAllOptionsFromMap(tableMap));
      setUseCodeValueOptions(getAllOptionsFromMap(codeValuesMap));
    } else {
      setUseTableOptions(tableMap[codeType] ?? []);
      setUseCodeValueOptions(codeValuesMap[codeType] ?? []);
    }
  };

  const handleOpenDetail = (row: CodeChunk) => {
    setModalLoading(true);
    setOpenModal(true);
    setSelectedRow(row);
    setModalLoading(false);
  };

  /* ============================ Render ============================ */

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <Box
        display={'inline-flex'}
        justifyContent={'space-between'}
        marginBottom={1}
      >
        <Box display={'flex'} alignItems={'center'} p={0.5} gap={0.5}>
          <Button
            startIcon={<ArrowBackIcon />}
            variant="outlined"
            sx={{
              mr: 1,
              borderRadius: 2,
              borderColor: '#767676',
              color: 'text.primary',
              height: '34px',
              textTransform: 'none',
            }}
            onClick={() => router.back()}
          >
            {t('Back')}
          </Button>
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Code Chunk Management')}
          </Typography>
        </Box>
      </Box>

      <SectionArea>
        <Grid container columns={12} spacing={1} sx={{ flex: 1, minHeight: 0 }}>
          <Grid
            sx={{
              width: isSidebarOpen ? 280 : 60,
              transition: 'width 0.3s',
            }}
            size={{ xs: 2 }}
            height={'100%'}
          >
            <CategorySidebar
              categories={categories.map((c) => c.label)}
              selected={
                categories.find((c) => c.value === selectedCategory)?.label ??
                ''
              }
              onSelect={(label) => {
                const found = categories.find((c) => c.label === label);
                if (found) {
                  setSelectedCategory(found.value);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }
              }}
              isOpen={isSidebarOpen}
              onToggle={() => setIsSidebarOpen((prev) => !prev)}
            />
          </Grid>
          <Grid
            size={{ xs: 10 }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              flex: 1,
              minWidth: 0,
            }}
          >
            <AppLoadingOverlay loading={loading} />
            <FilterBar
              setLoading={setLoading}
              setData={(data) => {
                setFilterState(data);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              onSearch={(data) => {
                setFilterState({
                  codeType: data.codeType === 'all' ? '' : data.codeType,
                  codeValue: data.codeValue === 'all' ? '' : data.codeValue,
                  table: data.table === 'all' ? '' : data.table,
                  search: data.search ?? '',
                });
              }}
              useCodeTypeOptions={useCodeTypeOptions}
              useCodeValueOptions={useCodeValueOptions}
              useTableOptions={useTableOptions}
              onCodeTypeChange={handleCodeTypeChange}
            />

            <SectionArea>
              <Box sx={{ p: 0, width: '100%', height: '100%' }}>
                <CodeChunkTable
                  rowData={rowData}
                  statusOptions={statusOptions}
                  onOpenDetail={handleOpenDetail}
                  totalCount={totalCount}
                  pagination={pagination}
                  onPaginationChange={(page, pageSize) =>
                    setPagination((prev) =>
                      prev.page === page && prev.pageSize === pageSize
                        ? prev
                        : { page, pageSize },
                    )
                  }
                />
              </Box>
            </SectionArea>
          </Grid>
        </Grid>
      </SectionArea>

      <FooterArea />

      {openModal && (
        <ChunkDetailDialog
          open={openModal}
          loading={modalLoading}
          data={selectedRow}
          onClose={() => setOpenModal(false)}
        />
      )}
    </Box>
  );
}
