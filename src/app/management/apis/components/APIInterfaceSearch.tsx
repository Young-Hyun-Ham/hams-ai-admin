'use client';

import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import DateRangePicker from '@/components/common/DateRangePicker';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { SearchArea } from '@/components/common/SearchArea';

/* ================= Types ================= */

interface Option {
  label: string;
  value: string;
}
interface OptionChip {
  label: string;
  value: string;
  code: string;
  chipColor: {
    bg: string;
    color: string;
  };
}

interface SearchReq {
  httpStatus: string;
  apiItem: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}

interface FilterBarProps {
  setData: React.Dispatch<React.SetStateAction<any>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onSearch: (searchReq: any) => Promise<void>;
  onResetPage: () => void;
}

/* ================= Component ================= */
export default function APIInterfaceSearch({
  setLoading,
  setData,
  onSearch,
  onResetPage,
}: FilterBarProps) {
  const { t } = useTranslation();
  const [httpStsOptions, setHttpStsOptions] = useState<OptionChip[]>([]);
  const [apiItemOptions, setApiItemOptions] = useState<Option[]>([]);

  const { control, handleSubmit, reset } = useForm<SearchReq>({
    defaultValues: {
      httpStatus: '',
      apiItem: '',
      dateRange: {
        start: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
    },
  });

  /* ===== Submit ===== */
  const onSubmit = async (data: SearchReq) => {
    await onSearch(data);
  };

  /* ===== Reset ===== */
  const handleReset = () => {
    reset({
      httpStatus: '',
      apiItem: '',
      dateRange: {
        start: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000),
        end: new Date(),
      },
    });
    onResetPage();
  };

  const fetchDtlCdLst = async (intg_cd_id: string): Promise<Option[]> => {
    try {
      const res = await commonCodeService.getDetailCodeList(intg_cd_id);
      return res.map((x) => ({
        label: x.intg_cd_val_des ?? '',
        value: x.intg_cd_val_cntn ?? '',
      }));
    } catch {
      return [];
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const httpStsLst = await fetchDtlCdLst('ICD00029');
      const httpStsChip: OptionChip[] = httpStsLst.map((x) => {
        const code = x.value ?? '';
        const isSuccess = code === '200';

        return {
          label: x.label ?? '',
          value: code,
          code,
          chipColor: {
            bg: isSuccess ? '#B9F6CA' : '#FECDD2',
            color: isSuccess ? '#000' : '#D32F2F',
          },
        };
      });

      //setHttpStsOptions([{ label: t('All'), value: 'all' }, ...httpStsLst]);
      setHttpStsOptions(httpStsChip);

      const apiItemLst = await fetchDtlCdLst('ICD00016');
      setApiItemOptions([{ label: t('All'), value: 'all' }, ...apiItemLst]);
      setLoading(false);
    };

    load();
  }, [setLoading, t]);

  return (
    <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleReset}>
      <Controller
        name="httpStatus"
        control={control}
        render={({ field }) => (
          <MultiSelectWithLabel
            label={t('HTTP Status')}
            size="small"
            options={httpStsOptions}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
            sx={{ minWidth: 160 }}
            hasCode="Y"
            isChip="Y"
          />
        )}
      />

      <Controller
        name="apiItem"
        control={control}
        render={({ field }) => (
          <MultiSelectWithLabel
            label={t('API Item')}
            size="small"
            options={apiItemOptions}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
            sx={{ minWidth: 200 }}
            hasCode="Y"
            isChip="N"
          />
        )}
      />

      <Controller
        name="dateRange"
        control={control}
        render={({ field }) => (
          <DateRangePicker
            label={t('Duration')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </SearchArea>
  );
}
