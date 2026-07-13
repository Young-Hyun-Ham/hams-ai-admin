'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';

import { FilterState } from '@/lib/types/promptPersonal';
import { SearchArea } from '@/components/common/SearchArea';
import SelectWithLabel from '@/components/common/Select';
import { promptPersonalService } from '@/lib/api/services/promptPersonalService';

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
}

export default function FilterBar({ confirmUnsaved, setData }: FilterBarProps) {
  const { t } = useTranslation();

  // States for dynamic options
  const [promptOptions, setPromptOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [typeOptions, setTypeOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [typeNameOptions, setTypeNameOptions] = useState<
    { label: string; value: string }[]
  >([]);

  const { handleSubmit, reset, watch, control } = useForm<FilterState>({
    defaultValues: {
      prompt: 'PRE_PROCESSING',
      type: 'UI',
      typeName: 'BOOKING_MASTER',
    },
  });

  const selectedType = watch('type');

  // Load initial options: PROMPT and TYPE
  useEffect(() => {
    const init = async () => {
      const [prompts, types] = await Promise.all([
        promptPersonalService.getPromptList(),
        promptPersonalService.getTypeList(),
      ]);
      setPromptOptions(prompts);
      setTypeOptions(types);
    };
    init();
  }, []);

  // Load TYPE NAME whenever TYPE changes
  useEffect(() => {
    const loadTypeName = async () => {
      if (selectedType) {
        const names = await promptPersonalService.getTypeNameList(selectedType);
        setTypeNameOptions(names);
      }
    };
    loadTypeName();
  }, [selectedType]);

  const onSubmit = async (form: FilterState) => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (ok) setData(form);
  };

  const handleReset = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (ok) {
      reset();
      setData({ prompt: '', type: '', typeName: '' });
    }
  };

  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {/* PROMPT Section */}
        <Controller
          name="prompt"
          control={control}
          render={({ field }) => (
            <SelectWithLabel
              label={t('Prompt')}
              {...field}
              options={promptOptions}
              size="small"
              sx={{ minWidth: 200 }}
            />
          )}
        />

        {/* TYPE Section */}
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <SelectWithLabel
              label={t('type')}
              {...field}
              options={typeOptions}
              size="small"
              sx={{ minWidth: 200 }}
            />
          )}
        />

        {/* TYPE NAME Section */}
        <Controller
          name="typeName"
          control={control}
          render={({ field }) => (
            <SelectWithLabel
              label={t('Type Name')}
              {...field}
              options={typeNameOptions}
              size="small"
              sx={{ minWidth: 200 }}
              disabled={!selectedType}
            />
          )}
        />
      </Box>
    </SearchArea>
  );
}
