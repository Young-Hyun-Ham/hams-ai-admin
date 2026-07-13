'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

// Internal Components
import { SearchArea } from '@/components/common/SearchArea';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';

// Types
import { Option } from '@/lib/types/chunk';
import { FilterState } from '@/lib/types/codeChunk';

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  useCodeTypeOptions: Option[];
  useCodeValueOptions: Option[];
  useTableOptions: Option[];
  onSearch: (data: FilterState) => void;
  onCodeTypeChange?: (codeType: string) => void;
}

/**
 * FilterBar Component
 * Provides search filters for Code Type and Table selection.
 */
export default function FilterBar({
  confirmUnsaved,
  setData,
  setLoading,
  useCodeTypeOptions,
  useCodeValueOptions,
  useTableOptions,
  onSearch,
  onCodeTypeChange,
}: FilterBarProps) {
  const { t } = useTranslation();

  const { register, handleSubmit, setValue, watch, reset } =
    useForm<FilterState>({
      defaultValues: {
        codeType: 'all',
        codeValue: 'all',
        table: 'all',
        search: '',
      },
    });

  /* ============================ Filter Logic ============================ */

  /**
   * Handles form submission and triggers the search callback
   */
  const onSubmit = async (data: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    setData(data);
    await onSearch(data);
  };

  /**
   * Resets the filter form to default values
   */
  const handleClear = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    const defaultValues: FilterState = {
      codeType: 'all',
      codeValue: 'all',
      table: 'all',
      search: '',
    };

    reset(defaultValues);
    setData(defaultValues);
    onSearch(defaultValues);
  };

  /**
   * Updates the Table options whenever the Code Type selection changes
   */
  const handleCodeTypeChange = (value: string) => {
    setValue('codeType', value);
    setValue('codeValue', 'all');
    setValue('table', 'all');
    onCodeTypeChange?.(value);
  };

  /* ============================ Render ============================ */

  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
      <MultiSelectWithLabel
        label={t('Code Type')}
        size="small"
        options={useCodeTypeOptions}
        value={watch('codeType') ?? ''}
        sx={{ minWidth: 160 }}
        {...register('codeType')}
        onChange={(e) => handleCodeTypeChange(e.target.value)}
      />
      <MultiSelectWithLabel
        label={t('Code Value')}
        size="small"
        options={useCodeValueOptions}
        value={watch('codeValue') ?? ''}
        sx={{ minWidth: 160 }}
        {...register('codeValue')}
      />
      <MultiSelectWithLabel
        label={t('Table')}
        size="small"
        options={useTableOptions}
        value={watch('table') ?? ''}
        sx={{ minWidth: 160 }}
        {...register('table')}
      />
      {/* <InputWithLabel
                label={t('Search')}
                sx={{ minWidth: 320 }}
                size="small"
                placeholder={t('Please enter your search term')}
                {...register('search')}
            /> */}
    </SearchArea>
  );
}
