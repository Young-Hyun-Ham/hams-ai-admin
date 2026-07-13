'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';

import ExpandGrid from './ExpandGrid';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { DetailCodeRes } from '@/lib/types/commonCode';
import SectionArea from '@/components/common/SectionArea';
import DateRangePicker from '@/components/common/DateRangePicker';
import useAlert from '@/lib/hooks/useAlert';
import {
  RedisMonitoringRow,
  RedisMonitoringSearchReq,
} from '@/lib/types/redis';
import { redisService } from '@/lib/api/services/redisService';
import SelectWithLabel from '@/components/common/Select';

type DataType = DetailCodeRes & {
  key: string;
  value: string;
  label: string;
  code: string;
};

const mapToSelect = (e: DetailCodeRes) => ({
  ...e,
  key: e.intg_cd_val_cntn,
  value: e.intg_cd_val_cntn || '',
  label: e.intg_cd_val_des || '',
  code: '',
});

export default function Page() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [executionType, setExecutionType] = useState<DataType[]>([]);
  const [executionStatus, setExecutionStatus] = useState<DataType[]>([]);
  const { showSnackbar } = useAlert();
  const [dataListRes, setDataListRes] = useState<RedisMonitoringRow[]>([]);
  const { register, control, watch, handleSubmit, reset } =
    useForm<RedisMonitoringSearchReq>({
      defaultValues: {
        bat_job_nm: '',
        bat_job_exec_tp_cd: 'all',
        redis_sync_sts_cd: 'all',
        dateRange: {
          start: new Date(new Date().setDate(new Date().getDate() - 3)),
          end: new Date(),
        },
      },
    });

  const fetchData = useCallback(async (data: RedisMonitoringSearchReq) => {
    try {
      console.log('search Parameter: ', data);
      const res = await redisService.getRedisMonitoring(data);
      setDataListRes(res);
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  // on submit search area
  const onSubmit = async (data: RedisMonitoringSearchReq) => {
    setLoading(true);
    try {
      await fetchData(data);
    } catch (err) {
      showSnackbar('error', 'Something wrong!!!');
    } finally {
      setLoading(false);
    }
  };

  // handle clear event
  const defaultValues: RedisMonitoringSearchReq = {
    bat_job_nm: '',
    bat_job_exec_tp_cd: 'all',
    redis_sync_sts_cd: 'all',
    dateRange: {
      start: new Date(new Date().setDate(new Date().getDate() - 3)),
      end: new Date(),
    },
  };
  const handleClear = () => {
    reset(defaultValues);
    onSubmit(defaultValues);
  };

  useEffect(() => {
    let isMounted = true;

    (async () => {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          commonCodeService.getDetailCodeList('ICD00009'),
          commonCodeService.getDetailCodeList('ICD00033'),
        ]);

        if (!isMounted) return;

        if (results[0].status === 'fulfilled') {
          let transformed = results[0].value.map(mapToSelect);

          transformed = [
            {
              key: '',
              code: '',
              label: 'All',
              value: 'all',
              intg_cd_val_cntn: '',
              intg_cd_val_dsp_seq: 0,
            },
            ...transformed,
          ];
          setExecutionType(transformed);
        } else {
          console.error(results[0].reason);
        }

        if (results[1].status === 'fulfilled') {
          let transformed = results[1].value.map(mapToSelect);

          transformed = [
            {
              key: '',
              code: '',
              label: 'All',
              value: 'all',
              intg_cd_val_cntn: '',
              intg_cd_val_dsp_seq: 0,
            },
            ...transformed,
          ];
          setExecutionStatus(transformed);
        } else {
          console.error(results[1].reason);
        }
        onSubmit(defaultValues);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      {/* --- 1. SEARCH SECTION --- */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Schedule Name')}
          size="small"
          placeholder={t('Please enter your search term')}
          value={watch('bat_job_nm') ?? ''}
          sx={{ minWidth: 100 }}
          {...register('bat_job_nm')}
        />
        <SelectWithLabel
          label={t('Execution Type')}
          size="small"
          options={executionType}
          value={watch('bat_job_exec_tp_cd') ?? ''}
          sx={{ minWidth: 160 }}
          {...register('bat_job_exec_tp_cd')}
        />
        <SelectWithLabel
          label={t('Execution Status')}
          size="small"
          options={executionStatus}
          value={watch('redis_sync_sts_cd') ?? ''}
          sx={{ minWidth: 160 }}
          {...register('redis_sync_sts_cd')}
        />
        <Controller
          name="dateRange"
          control={control}
          render={({ field }) => (
            <DateRangePicker
              label={t('Execution Duration')}
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
      </SearchArea>

      <SectionArea>
        <Box
          className="ag-theme-alpine"
          sx={{
            flex: 1,
            width: '100%',
            p: 1,
            '& .ag-header': {
              borderTop: '1px solid #e0e0e0',
              backgroundColor: 'white',
            },
            '& .ag-root-wrapper': {
              border: 'none',
              borderRadius: 0,
            },
          }}
        >
          <ExpandGrid items={dataListRes} />
        </Box>
      </SectionArea>
    </Box>
  );
}
