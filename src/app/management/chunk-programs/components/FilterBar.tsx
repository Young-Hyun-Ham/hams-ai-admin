'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import InputWithLabel from '@/components/common/Input';
import { FilterState } from '@/lib/types/chunkProgram';
import { SearchArea } from '@/components/common/SearchArea';

// ================= Interface =================
interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
}

// ================= Main Component =================
export default function FilterBar({ confirmUnsaved, setData }: FilterBarProps) {
  const { t } = useTranslation();
  const { register, handleSubmit, reset } = useForm<FilterState>({
    defaultValues: {
      search: '',
    },
  });

  // ============ Submit Handler ===============
  const onSubmit = async (form: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;
    const apiFilterState = {
      search: form.search,
    };
    setData(apiFilterState);
  };

  // ============ Reset Handler ===============
  const handleReset = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));

    if (ok) {
      const valuesToReset = { search: '' };
      reset(valuesToReset);
      setData(valuesToReset);
    }
  };

  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      {/* Search */}
      <InputWithLabel
        label={t('Search')}
        size="small"
        placeholder={t('Please enter your search term')}
        sx={{ minWidth: 300 }}
        {...register('search')}
      />
    </SearchArea>
  );
}
