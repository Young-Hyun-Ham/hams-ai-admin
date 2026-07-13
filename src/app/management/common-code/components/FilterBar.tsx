'use client';

/* ============================ External Libraries ============================ */
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import InputWithLabel from '@/components/common/Input';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';

/* ============================ Types & Constants ============================ */
import { FilterState } from '@/lib/types/commonCode';
import { SearchArea } from '@/components/common/SearchArea';

/* ============================ Constants ============================ */
const STATUS_COLORS = {
  Y: { bg: '#B9F6CA', color: '#000000DE' },
  N: { bg: '#FECDD2', color: '#D32F2F' },
};

const MASTER_CODE_STATUS_OPTIONS = [
  {
    label: 'Active',
    value: 'Y',
    code: 'Active',
    chipColor: STATUS_COLORS.Y,
  },
  {
    label: 'Inactive',
    value: 'N',
    code: 'Inactive',
    chipColor: STATUS_COLORS.N,
  },
];

/* ============================ Props ============================ */
interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  onSearch: (data: FilterState) => void;
  onReset?: () => void;
}

/* ============================ Component ============================ */
/**
 * FilterBar
 * Provides filter and search controls for master code list.
 */
export default function FilterBar({
  confirmUnsaved,
  onSearch,
  onReset,
}: FilterBarProps) {
  const { t } = useTranslation();

  const defaultValues: FilterState = {
    masterCodeId: '',
    masterCodeName: '',
    masterCodeStatus: 'all',
    masterCodeDescription: '',
  };

  const [initialValues] = useState(defaultValues);

  const { register, handleSubmit, reset, control } = useForm<FilterState>({
    defaultValues,
  });

  /* ============================ Watchers ============================ */
  const statusValues = useWatch({
    control,
    name: 'masterCodeStatus',
  });

  /* ============================ Handlers ============================ */
  /**
   * Handle search submission.
   */
  const onSubmit = async (form: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    onSearch({
      ...form,
      masterCodeStatus:
        form.masterCodeStatus === 'all' ? '' : form.masterCodeStatus,
    });
  };

  /**
   * Handle filter reset.
   */
  const handleReset = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    reset(initialValues);
    onReset?.();
  };

  /* ============================ Render ============================ */
  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <InputWithLabel
        label={t('Master Code ID')}
        size="small"
        sx={{ minWidth: 160 }}
        {...register('masterCodeId')}
      />

      <InputWithLabel
        label={t('Master Code Name')}
        size="small"
        sx={{ minWidth: 180 }}
        {...register('masterCodeName')}
      />

      <MultiSelectWithLabel
        label={t('Master Code Status')}
        size="small"
        options={MASTER_CODE_STATUS_OPTIONS.map((o) => ({
          ...o,
          label: t(o.label),
        }))}
        value={statusValues}
        sx={{ minWidth: 150 }}
        hasCode="N"
        isChip="Y"
        {...register('masterCodeStatus')}
      />

      <InputWithLabel
        label={t('Master Code Description')}
        size="small"
        sx={{ minWidth: 220 }}
        {...register('masterCodeDescription')}
      />
    </SearchArea>
  );
}
