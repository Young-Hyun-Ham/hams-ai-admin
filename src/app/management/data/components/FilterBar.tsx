'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { Option } from '@/lib/types/chunk';
import { FilterState, StructureRes } from '@/lib/types/data';
import { SearchArea } from '@/components/common/SearchArea';
import { fetchBizkeyProgram } from '@/lib/utils/commonCodeUtils';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import { dataService } from '@/lib/api/services/dataService';

interface FilterBarProps {
  confirmUnsaved?: () => Promise<boolean>;
  setData: React.Dispatch<React.SetStateAction<FilterState>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onSearch: (data: FilterState, stru: StructureRes) => Promise<void>;
}

export default function FilterBar({
  confirmUnsaved,
  setData,
  setLoading,
  onSearch,
}: FilterBarProps) {
  const { t } = useTranslation(); // i18n
  const [pageTltOptions, setPageTltOptions] = useState<Option[]>([
    { label: 'All', value: 'all', code: '' },
  ]);
  const [structureTypeOptions, setStructureTypeOptions] = useState<Option[]>(
    [],
  );
  const [rawStructureList, setRawStructureList] = useState<StructureRes[]>([]);

  const { register, handleSubmit, setValue, watch } = useForm<FilterState>({
    defaultValues: {
      structureType: '',
      stream: 'all',
      module: 'all',
      pageTitle: 'all',
      search: '',
    },
  });
  const streamValue = watch('stream');
  const firstModuleValue = watch('module');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await dataService.getStructureList();
        setRawStructureList(res);

        const options: Option[] = res
          .filter((x) => x.status === 'Y')
          .map((item: StructureRes) => ({
            value: item.type_code,
            label: item.type_name,
          }));

        setStructureTypeOptions(options);

        if (options.length > 0) {
          setValue('structureType', options[0].value);
        }
      } catch (err) {
        console.error('Load structure type failed: ', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [setValue]);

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

    const stru = rawStructureList.find(
      (x) => x.type_code === data.structureType,
    );

    if (!stru) return;

    setData(data);
    await onSearch(data, stru);
  };

  const handleClear = async () => {
    const ok = await (confirmUnsaved
      ? confirmUnsaved()
      : Promise.resolve(true));
    if (!ok) return;

    if (structureTypeOptions.length > 0) {
      setValue('structureType', structureTypeOptions[0].value);
    }

    setValue('module', 'all');
    setValue('pageTitle', 'all');
    setValue('search', '');
  };

  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
      <SelectWithLabel
        label={t('Structure Type')}
        size="small"
        options={structureTypeOptions}
        sx={{ minWidth: 160 }}
        value={watch('structureType') || ''}
        {...register('structureType')}
      />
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
        placeholder={t('Please enter your search term')}
        {...register('search')}
      />
    </SearchArea>
  );
}
