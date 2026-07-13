'use client';

import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { DescriptionOutlined } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import { chunkService } from '@/lib/api/services/chunkService';
import { ModuleFilter, ModuleTableProps, Option } from '@/lib/types/chunk';
import InputWithLabel from '@/components/common/Input';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import SectionArea from '@/components/common/SectionArea';
import useAlert from '@/lib/hooks/useAlert';

export default function ModuleChunkCategoryClient({
  resolvedParams,
}: {
  resolvedParams: { stream: string; module: string; category: string };
}) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [fileCategoryOptions, setFileCategoryOptions] = useState<Option[]>([]);
  const [rows, setRows] = useState<ModuleTableProps[]>([]);
  const streamParam = resolvedParams.stream?.toUpperCase();
  const moduleParam = resolvedParams.module?.toUpperCase();
  const categoryParam = resolvedParams.category?.toUpperCase() ?? 'all';
  const ITEMS_PER_ROW = 6;
  const INITIAL_ROWS = 3;
  const [totalChunk, setTotalChunk] = useState(0);
  const [loadingViewMore, setLoadingViewMore] = useState(false);
  const [streamComboCd, setStreamComboCd] =
    useState<string>('ICD00004,ICD00005');
  const { register, handleSubmit, setValue, watch, reset } =
    useForm<ModuleFilter>({
      defaultValues: {
        stream: streamParam,
        module: 'all',
        type: 'all',
        category: categoryParam,
        search: '',
      },
    });
  const router = useRouter();
  const { showSnackbar } = useAlert();

  const fileCategoryValue = watch('category');

  const handleViewMore = useCallback(async () => {
    setLoadingViewMore(true);
    const data: ModuleFilter = {
      stream: watch('stream'),
      module: watch('module'),
      category: fileCategoryValue,
      search: watch('search'),
      limit: INITIAL_ROWS * ITEMS_PER_ROW,
      skip: rows.length,
    };
    try {
      const res = await chunkService.getListChunk(data);

      const rowsWithId = res.chunkList.map((item) => ({
        ...item,
      }));

      setRows([...rows, ...rowsWithId]);
    } catch (error) {
      console.error('Failed to fetch:', error);
    } finally {
      setLoadingViewMore(false);
    }
  }, [fileCategoryValue, rows, watch]);

  // Reset specific fields
  const handleClear = () => {
    const defaultValues: ModuleFilter = {
      stream: streamParam,
      module: 'all',
      type: 'all',
      category: categoryParam,
      search: '',
    };
    reset(defaultValues);
    onSubmit(defaultValues);
  };

  const onSubmit = (data: ModuleFilter) => {
    loadAll([fetchData(data)]);
  };

  const loadAll = useCallback(
    async (tasks: any) => {
      setLoading(true);
      try {
        await Promise.all(tasks);
      } catch (err) {
        showSnackbar('error', t('Something wrong!!!'));
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar, t],
  );

  const loadConstant = useCallback(
    async (id: string, setter: React.Dispatch<any>, isAll: boolean) => {
      try {
        let transformed;
        const res = await chunkService.getConstant(id);

        transformed = res.map((item) => ({
          label: item.intg_cd_val_des,
          value: item.intg_cd_val_cntn,
        }));

        if (isAll) {
          transformed = [{ label: 'All', value: 'all' }, ...transformed];
        }
        setter(transformed);
      } catch (err) {
        console.error('Error fetching:', err);
      }
    },
    [],
  );

  const fetchData = useCallback(async (filters?: ModuleFilter) => {
    try {
      const res = await chunkService.getListChunk({
        ...filters,
        skip: 0,
        limit: INITIAL_ROWS * ITEMS_PER_ROW,
      });

      const rowsWithId = res.chunkList.map((item) => ({
        ...item,
      }));

      setRows(rowsWithId);
      setTotalChunk(res.total);
    } catch (error) {
      console.error('Failed to fetch:', error);
    }
  }, []);

  useEffect(() => {
    setValue('category', categoryParam);
  }, [categoryParam, setValue]);

  useEffect(() => {
    if (fileCategoryValue && fileCategoryValue == 'MAN') {
      setStreamComboCd('ICD00004');
    } else if (fileCategoryValue && fileCategoryValue == 'UIC') {
      setStreamComboCd('ICD00005');
    } else if (fileCategoryValue && fileCategoryValue == 'SOP') {
      setStreamComboCd('ICD00028');
    } else {
      setStreamComboCd('ICD00004,ICD00005');
    }
    setValue('stream', streamParam);
  }, [fileCategoryValue, setValue, streamParam]);

  useEffect(() => {
    void (async () => {
      await loadAll([
        loadConstant('ICD00001', setFileCategoryOptions, true),
        fetchData({
          stream: streamParam,
          module: moduleParam,
          category: categoryParam,
        }),
      ]);
    })();
  }, [
    streamParam,
    moduleParam,
    categoryParam,
    loadAll,
    loadConstant,
    fetchData,
  ]);

  const getTagStyles = useCallback((type: string) => {
    if (type === 'MAN') {
      return {
        bgcolor: '#90CAF9',
        color: '#000000',
      };
    }
    return {
      bgcolor: '#FFD600',
      color: '#000000',
    };
  }, []);

  const categoryPathMap: Record<string, string> = {
    UIC: 'uic',
    MAN: 'man',
    SOP: 'sop',
  };

  const handleCardDoubleClick = useCallback(
    async (item: ModuleTableProps) => {
      const subPath = categoryPathMap[item.docu_fil_ctgy_cd];
      router.push(
        `/knowledge/chunks/${item.strm_cd?.toLowerCase()}/${item.mod_cd?.toLowerCase()}/${subPath}/${item.docu_fil_id}`,
      );
    },
    [router],
  );

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
      overflow={'hidden'}
    >
      <AppLoadingOverlay loading={loading} />
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <CodeSubcodeGroup
          targetCode={streamComboCd}
          register={register}
          watch={watch}
          setValue={setValue}
          codeProps={{
            isMulti: true,
            sx: { width: 160 },
            isDefaultEmpty: true,
          }}
          subcodeProps={{
            isMulti: true,
            sx: { width: 215 },
            isDefaultEmpty: true,
          }}
        />
        <MultiSelectWithLabel
          label={t('File Category')}
          size="small"
          options={fileCategoryOptions}
          value={watch('category') ?? ''}
          sx={{ minWidth: 160 }}
          {...register('category')}
        />
        <InputWithLabel
          label={t('Search')}
          sx={{ minWidth: 320 }}
          size="small"
          placeholder={t('Please enter your search item')}
          {...register('search')}
        />
      </SearchArea>
      <Box display="flex" flex={1} mt={1.5} minHeight={0} overflow="hidden">
        <SectionArea sx={{ px: 1.5, py: 1 }}>
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Chunk List')}
          </Typography>

          {rows.length == 0 && !loading ? (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 0,
              }}
            >
              <Box sx={{ textAlign: 'center' }}>
                <DescriptionOutlined
                  sx={{ fontSize: 40, mb: 1.5, color: '#DDE4EA' }}
                />
                <Typography variant="body1" sx={{ color: '#DDE4EA' }}>
                  {t('No data found')}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box
              sx={{
                flexGrow: 1,
                overflowY: 'auto',
                pr: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(6, 1fr)',
                columnGap: 2,
                rowGap: 1.5,
                alignContent: 'start',
              }}
            >
              {rows.map((item) => (
                <Paper
                  key={item.docu_fil_id}
                  elevation={0}
                  onDoubleClick={() => handleCardDoubleClick(item)}
                  sx={{
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    p: 1.5,
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'all 0.2s',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      borderColor: 'primary.main',
                      cursor: 'pointer',
                    },
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: getTagStyles(item.docu_fil_ctgy_cd).bgcolor,
                      color: getTagStyles(item.docu_fil_ctgy_cd).color,
                      px: 1,
                      py: 0.5,
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: '400',
                      mb: 1.5,
                      display: 'inline-block',
                      width: 'fit-content',
                    }}
                  >
                    {item.docu_fil_ctgy_nm}
                  </Box>
                  <Typography
                    sx={{
                      color: '#2c3e50',
                      fontSize: '12px',
                      fontWeight: 500,
                      lineHeight: 1.3,
                      mb: 1,
                      wordBreak: 'break-word',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {item.docu_fil_nm}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      mt: 'auto',
                      color: '#9e9e9e',
                      fontSize: '12px',
                      fontWeight: 500,
                    }}
                  >
                    {item.docu_fil_ownr_id}
                  </Typography>
                </Paper>
              ))}
              {rows.length < totalChunk && (
                <Box
                  sx={{
                    gridColumn: '1 / -1',
                    textAlign: 'center',
                  }}
                >
                  <Button
                    variant="outlined"
                    onClick={handleViewMore}
                    startIcon={
                      loadingViewMore ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <ExpandMoreIcon />
                      )
                    }
                    disabled={loadingViewMore}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      color: '#334155',
                      backgroundColor: '#ffffff',
                      borderRadius: '9999px',
                      border: '1px solid #CBD5E1',
                      px: 2.5,
                      py: 0.7,
                      fontSize: '14px',
                      transition: '0.15s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'rgba(25, 118, 210, 0.04)',
                      },
                    }}
                  >
                    {loadingViewMore ? `${t('Loading')}...` : t('View More')}
                  </Button>
                </Box>
              )}
            </Box>
          )}
        </SectionArea>
      </Box>
    </Box>
  );
}
