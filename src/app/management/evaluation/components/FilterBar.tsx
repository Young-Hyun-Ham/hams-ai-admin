'use client';

/* React +───+ */
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

/* Internal Components +───+*/
import { SearchArea } from '@/components/common/SearchArea';
import DateRangePicker from '@/components/common/DateRangePicker';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';

/* Types +───+ */
import { FilterState } from '@/lib/types/evaluation';

/* +───+ Props +───+ */
interface FilterBarProps {
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  onSearch: (data: FilterState) => void;
  onReset?: () => void;
}

/*  +───+ Component +───+ */
export default function FilterBar({
  setData,
  onSearch,
  onReset,
}: FilterBarProps) {
  /* +───+ States +───+ */
  const { t } = useTranslation();

  /* +───+ Hooks +───+ */
  const { control, handleSubmit, reset } = useForm<FilterState>({
    defaultValues: {
      dateRange: {
        start: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
      flow: '',
      min_overall_score: '0',
    },
  });

  /* +───+ Functions +───+ */
  const onSubmit = async (form: FilterState) => {
    setData(form);
    onSearch({ ...form });
  };

  const handleReset = async () => {
    const defaultValues: FilterState = {
      dateRange: {
        start: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
      flow: '',
      min_overall_score: '0',
    };
    reset(defaultValues);
    onSearch(defaultValues);
    onReset?.();
  };

  /* +───+ Render +───+ */
  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <Controller
        control={control}
        name="min_overall_score"
        render={({ field }) => (
          <SelectWithLabel
            label={t('Min Overall Score')}
            size="small"
            sx={{ minWidth: 200 }}
            options={[
              { label: t('Any Score'), value: '0' },
              { label: t('0.5 < (Low)'), value: '0.4' },
              { label: t('> 0.5 (Medium)'), value: '0.5' },
              { label: t('> 0.8 (High)'), value: '0.8' },
              { label: t('> 0.9 (Excellent)'), value: '0.9' },
            ]}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
          />
        )}
      />
      <Controller
        name="dateRange"
        control={control}
        render={({ field }) => (
          <DateRangePicker
            label={t('Date Range')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="flow"
        render={({ field }) => (
          <InputWithLabel
            label={t('Flow/Scenario')}
            size="small"
            placeholder={t('Please enter your flow/scenario...')}
            sx={{ minWidth: 300 }}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
          />
        )}
      />
    </SearchArea>
  );
}
