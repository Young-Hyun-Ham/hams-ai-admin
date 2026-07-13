'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import SelectWithLabel from '@/components/common/Select';
import { Option } from '@/lib/types/chunk';
import InputWithLabel from '@/components/common/Input';
import { FilterState } from '@/lib/types/intent';
import { fetchBizkeyProgram } from '@/lib/utils/commonCodeUtils';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import { SearchArea } from '@/components/common/SearchArea';

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onSearch: (data: FilterState) => Promise<void>;
  resetData?: () => void;
}

export default function FilterBar({
  confirmUnsaved,
  setData,
  setLoading,
  onSearch,
  resetData,
}: FilterBarProps) {
  const { t } = useTranslation(); // i18n
  const [pageTltOptions, setPageTltOptions] = useState<Option[]>([
    { label: 'All', value: 'all', code: '' },
  ]);
  const { register, handleSubmit, setValue, watch } = useForm<FilterState>({
    defaultValues: {
      stream: '',
      module: '',
      pageTitle: 'all',
      search: '',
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
    setData(data);
    await onSearch(data);
  };

  const handleClear = () => {
    setValue('module', 'all');
    setValue('pageTitle', 'all');
    setValue('search', '');
    if (resetData) {
      resetData();
    }
  };

  return (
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
      <InputWithLabel
        label={t('Search')}
        sx={{ minWidth: 320 }}
        size="small"
        placeholder={t('Please enter your search item')}
        {...register('search')}
      />
    </SearchArea>
  );
}
