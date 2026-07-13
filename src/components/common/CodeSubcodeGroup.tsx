'use client';
import React, { useEffect, useState } from 'react';
import {
  UseFormRegister,
  UseFormWatch,
  UseFormSetValue,
} from 'react-hook-form';
import { SxProps, Theme } from '@mui/material';
import { useTranslation } from 'react-i18next';

import MultiSelectWithLabel from './MultiSelectWithLabel';

import { Option } from '@/lib/types/chunk';
import SelectWithLabel from '@/components/common/Select';
import { MasterData } from '@/lib/types/commonCode';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';

interface SelectConfig {
  sx?: SxProps<Theme>;
  label?: string;
  placeholder?: string;
  isAll?: boolean;
  allLabel?: string;
  isMulti?: boolean;
  [key: string]: any;
}

interface StreamModuleGroupProps {
  targetCode: string;
  register: UseFormRegister<any>;
  watch: UseFormWatch<any>;
  setValue: UseFormSetValue<any>;
  codeFieldName?: string;
  subcodeFieldName?: string;
  codeProps?: SelectConfig;
  subcodeProps?: SelectConfig;
}

export const CodeSubcodeGroup = ({
  targetCode,
  register,
  watch,
  setValue,
  codeFieldName = 'stream',
  subcodeFieldName = 'module',
  codeProps = {},
  subcodeProps = {},
}: StreamModuleGroupProps) => {
  const { t } = useTranslation(); // i18n
  const [masterData, setMasterData] = useState<MasterData | null>(null);
  const [streamOptions, setStreamOptions] = useState<Option[]>([]);
  const [moduleOptions, setModuleOptions] = useState<Option[]>([]);

  const streamValue = watch(codeFieldName);
  const {
    isAll: sIsAll = true,
    allLabel: sAllLabel = 'All',
    isMulti: sMulti = false,
    ...restStreamProps
  } = codeProps;
  const {
    isAll: mIsAll = true,
    allLabel: mAllLabel = 'All',
    isMulti: mMulti = false,
    ...restModuleProps
  } = subcodeProps;

  useEffect(() => {
    const initData = async () => {
      const data = await getCommonOptions(targetCode);
      if (data) {
        setMasterData(data);
        const opts = [...data.codes];
        if (sIsAll) opts.unshift({ value: 'all', label: sAllLabel });
        setStreamOptions(opts);
      }
    };
    initData();
  }, [targetCode]);

  useEffect(() => {
    if (streamOptions.length > 0 && !streamValue) {
      const index = sIsAll ? 1 : 0;
      setValue(codeFieldName, streamOptions[index]?.value ?? '');
    }
  }, [streamOptions]);

  useEffect(() => {
    if (!masterData || !streamValue) return;

    let newModules: Option[] = [];

    if (!streamValue || streamValue === 'all') {
      const allModulesRaw = Object.values(masterData.sub_codes).flat();

      const uniqueMap = new Map<string, Option>();
      for (const item of allModulesRaw) {
        if (!uniqueMap.has(item.value)) {
          uniqueMap.set(item.value, item);
        }
      }
      newModules = Array.from(uniqueMap.values());
    } else {
      const streamValues = streamValue.split(',');
      streamValues.forEach((stream: string) => {
        newModules = [...masterData.sub_codes[stream], ...newModules];
      });
      // newModules = masterData.sub_codes[streamValue] || [];
    }

    const finalOpts = [...newModules];

    if (mIsAll) finalOpts.unshift({ value: 'all', label: mAllLabel });
    setModuleOptions(finalOpts);

    setValue(subcodeFieldName, 'all');
  }, [streamValue, masterData, mIsAll, mAllLabel, subcodeFieldName]);

  return (
    <>
      {sMulti ? (
        <MultiSelectWithLabel
          required
          size="small"
          label={t('Stream')}
          {...restStreamProps}
          value={watch(codeFieldName)}
          options={streamOptions}
          {...register(codeFieldName)}
          requiredAtLeastOne={true}
          sx={{
            minWidth: 160,
            ...restStreamProps.sx,
          }}
        />
      ) : (
        <SelectWithLabel
          required
          size="small"
          label={t('Stream')}
          {...restStreamProps}
          value={watch(codeFieldName)}
          options={streamOptions}
          {...register(codeFieldName)}
          sx={{
            minWidth: 160,
            ...restStreamProps.sx,
          }}
        />
      )}
      {mMulti ? (
        <MultiSelectWithLabel
          required
          size="small"
          label={t('Module')}
          {...restModuleProps}
          value={watch(subcodeFieldName)}
          options={moduleOptions}
          {...register(subcodeFieldName)}
          sx={{
            minWidth: 215,
            ...restModuleProps.sx,
          }}
        />
      ) : (
        <SelectWithLabel
          required
          size="small"
          label={t('Module')}
          {...restModuleProps}
          value={watch(subcodeFieldName)}
          options={moduleOptions}
          {...register(subcodeFieldName)}
          sx={{
            minWidth: 215,
            ...restModuleProps.sx,
          }}
        />
      )}
    </>
  );
};
