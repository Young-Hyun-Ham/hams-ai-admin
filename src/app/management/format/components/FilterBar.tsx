'use client';

/* ============================ React & i18n ============================ */
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import { SearchArea } from '@/components/common/SearchArea';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import InputWithLabel from '@/components/common/Input';

/* ============================ Types ============================ */
import { Option } from '@/lib/types/chunk';
import { FilterState } from '@/lib/types/format';

/* ============================ Props ============================ */
interface FilterBarProps {
  mainTypeOptions: Option[];
  subTypeMap: Record<string, Option[]>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  confirmUnsaved?: () => Promise<boolean>;
  onSearch: (data: FilterState) => void;
  onReset?: () => void;
}

/* ============================ Component ============================ */
/**
 * FilterBar
 * Handles search and filter conditions for format list.
 */
export default function FilterBar({
  mainTypeOptions,
  subTypeMap,
  setData,
  setLoading,
  confirmUnsaved,
  onSearch,
  onReset,
}: FilterBarProps) {
  const { t } = useTranslation();

  /* ============================ Local State ============================ */
  const [subTypeOptions, setSubTypeOptions] = useState<Option[]>([]);

  /* ============================ Form ============================ */
  const { control, register, handleSubmit, watch, setValue, reset } =
    useForm<FilterState>({
      defaultValues: {
        main_type: 'all',
        sub_type: 'all',
        search: '',
      },
    });

  const mainTypeValue = watch('main_type');

  /* ============================ Effects ============================ */
  useEffect(() => {
    if (!mainTypeValue || mainTypeValue === 'all') {
      const allSubs = Object.values(subTypeMap).flat();
      setSubTypeOptions([{ label: t('All'), value: 'all' }, ...allSubs]);
    } else {
      setSubTypeOptions([
        { label: t('All'), value: 'all' },
        ...(subTypeMap[mainTypeValue] ?? []),
      ]);
    }

    setValue('sub_type', 'all');
  }, [mainTypeValue, subTypeMap, setValue, t]);

  /* ============================ Handlers ============================ */
  const onSubmit = async (form: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));

    if (!ok) return;

    setData(form);
    onSearch({ ...form });
  };

  const handleReset = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));

    if (!ok) return;

    const defaultValues: FilterState = {
      main_type: 'all',
      sub_type: 'all',
      search: '',
    };

    reset(defaultValues);
    onSearch(defaultValues);
    onReset?.();
  };

  /* ============================ Render ============================ */
  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <Controller
        control={control}
        name="main_type"
        render={({ field }) => (
          <MultiSelectWithLabel
            label={t('Type')}
            size="small"
            options={mainTypeOptions}
            value={field.value!}
            onChange={(e) => field.onChange(e.target.value)}
            sx={{ minWidth: 160 }}
            hasCode="N"
            isChip="N"
          />
        )}
      />

      <Controller
        control={control}
        name="sub_type"
        render={({ field }) => (
          <MultiSelectWithLabel
            label={t('Sub Type')}
            size="small"
            options={subTypeOptions}
            value={field.value!}
            onChange={(e) => field.onChange(e.target.value)}
            sx={{ minWidth: 160 }}
            hasCode="N"
            isChip="N"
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
