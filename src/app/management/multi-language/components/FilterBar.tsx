'use client';

import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import InputWithLabel from '@/components/common/Input';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { SearchArea } from '@/components/common/SearchArea';

import { Option, FilterState } from '@/lib/types/language';

/* ============================== Types ============================== */

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  languageOptions: Option[];
  onSearch: (data: FilterState) => void;
  onReset?: () => void;
}

/* ============================== Component ============================== */
/**
 * FilterBar
 * Provides language filtering and text search functionality.
 */
export default function FilterBar({
  confirmUnsaved,
  setData,
  setLoading,
  languageOptions,
  onSearch,
  onReset,
}: FilterBarProps) {
  const { t } = useTranslation();
  const [initialValues, setInitialValues] = useState<FilterState | null>(null);

  const { control, register, handleSubmit, getValues, reset } =
    useForm<FilterState>({
      defaultValues: {
        language: 'all',
        search: '',
      },
    });

  /* ============================== Initialization ============================== */
  useEffect(() => {
    const init = async () => {
      setInitialValues(getValues());
    };

    init();
  }, [getValues]);

  /* ============================== Submit Handler ============================== */
  const onSubmit = async (form: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    setData(form);
    onSearch({ ...form });
  };

  /* ============================== Reset Handler ============================== */
  const handleReset = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    const defaultValues = initialValues || { language: 'all', search: '' };

    reset(defaultValues);
    onSearch(defaultValues);
    onReset?.();
  };

  /* ============================== Render ============================== */
  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <Controller
        control={control}
        name="language"
        render={({ field }) => (
          <MultiSelectWithLabel
            label={t('Language')}
            size="small"
            options={languageOptions}
            value={field.value}
            onChange={(value) => field.onChange(value)}
            sx={{ minWidth: 220 }}
          />
        )}
      />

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
