'use client';
import { Box, Button, IconButton } from '@mui/material';
import { useEffect, useState } from 'react';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import SelectWithLabel from '@/components/common/Select';
import { Option } from '@/lib/types/chunk';
import InputWithLabel from '@/components/common/Input';
import { COLORS } from '@/lib/theme';
import { FilterState } from '@/lib/types/intent';
import { fetchBizkeyProgram } from '@/lib/utils/commonCodeUtils';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import { SearchArea } from '@/components/common/SearchArea';

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setLoading: (loading: boolean) => void;
  onSearch: (data: FilterState) => Promise<void>;
  onResetData?: () => void;
}

export default function FilterBar({
  confirmUnsaved,
  setLoading,
  onSearch,
  onResetData,
}: FilterBarProps) {
  const { t } = useTranslation(); // i18n
  const [pageTltOptions, setPageTltOptions] = useState<Option[]>([
    { label: 'All', value: 'all', code: '' },
  ]);
  const { register, handleSubmit, setValue, watch, reset } =
    useForm<FilterState>({
      defaultValues: {
        stream: 'all',
        module: '',
        pageTitle: 'all',
      },
    });
  const streamValue = watch('stream');
  const firstModuleValue = watch('module');

  useEffect(() => {
    if (!streamValue) return;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchBizkeyProgram(
          streamValue,
          firstModuleValue,
          true,
          true,
        );
        setPageTltOptions(data);
        setValue('pageTitle', 'all');
      } catch (err) {
        console.error('Somthing wrong: ', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [streamValue, firstModuleValue]);

  const onSubmit = async (data: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;
    await onSearch(data);
  };

  const handleClear = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));

    if (!ok) return;
    const defaultValues: FilterState = {
      stream: 'all',
      module: 'all',
      pageTitle: 'all',
      search: '',
    };
    reset(defaultValues);
    if (onResetData) {
      onResetData();
    }
  };

  return (
    <Box
      sx={{
        '& > div > div': {
          border: 'none !important',
        },
      }}
    >
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <CodeSubcodeGroup
          targetCode="ICD00004"
          register={register}
          watch={watch}
          setValue={setValue}
        />
        <SelectWithLabel
          label={t('Page Title')}
          size="small"
          sx={{ minWidth: 345 }}
          value={watch('pageTitle')}
          options={pageTltOptions}
          {...register('pageTitle')}
        />
      </SearchArea>
    </Box>
  );
}
