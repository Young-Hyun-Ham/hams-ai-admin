'use client';

/* ============================ External Libraries ============================ */
import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

/* ============================ Internal Components ============================ */
import InputWithLabel from '@/components/common/Input';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import SelectWithLabel, {
  SelectWithLabelOption,
} from '@/components/common/Select';

/* ============================ Types & Constants ============================ */
import { SearchArea } from '@/components/common/SearchArea';
import { FilterState } from '@/lib/types/promptHistory';

/* ============================ Props ============================ */
interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  onSearch: (data: FilterState) => void;
  onReset?: () => void;
}

export const PROMPT_OPTIONS: SelectWithLabelOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Pre Processing', value: 'ppg' },
  { label: 'RAG', value: 'rag' },
  { label: 'Orchestration', value: 'orc' },
  { label: 'API', value: 'api' },
];

export const TYPE_OPTIONS: SelectWithLabelOption[] = [
  { label: 'All', value: 'all' },
  { label: 'UI', value: 'ui' },
  { label: 'Document', value: 'doc' },
  { label: 'Process', value: 'prc' },
];

export const TYPE_NAME_OPTIONS: SelectWithLabelOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Booking Master', value: 'booking' },
];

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
    prompt: 'all',
    type: 'all',
    typeName: 'all',
  };

  const [initialValues] = useState(defaultValues);
  const [promptOptions, setPromptOptions] =
    useState<SelectWithLabelOption[]>(PROMPT_OPTIONS);
  const [typeOptions, setTypeOptions] =
    useState<SelectWithLabelOption[]>(TYPE_OPTIONS);
  const [typeNameOptions, setTypeNameOptions] =
    useState<SelectWithLabelOption[]>(TYPE_NAME_OPTIONS);

  const { register, handleSubmit, reset, watch } = useForm<FilterState>({
    defaultValues,
  });

  useEffect(() => {
    (async () => {
      // setLoading(true);
      try {
        setPromptOptions(PROMPT_OPTIONS);
        setTypeOptions(TYPE_OPTIONS);
        setTypeNameOptions(TYPE_NAME_OPTIONS);
      } catch (err) {
        console.error('Somthing wrong: ', err);
      } finally {
        // setLoading(false);
      }
    })();
  }, []);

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
      <SelectWithLabel
        label={t('Prompt')}
        size="small"
        sx={{ minWidth: 200 }}
        value={watch('prompt')}
        options={promptOptions}
        {...register('prompt')}
      />

      <SelectWithLabel
        label={t('Type')}
        size="small"
        sx={{ minWidth: 200 }}
        value={watch('type')}
        options={typeOptions}
        {...register('type')}
      />

      <SelectWithLabel
        label={t('Type Name')}
        size="small"
        sx={{ minWidth: 200 }}
        value={watch('typeName')}
        options={typeNameOptions}
        {...register('typeName')}
      />
    </SearchArea>
  );
}
