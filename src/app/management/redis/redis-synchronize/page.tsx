'use client';
import React, { useState, useEffect } from 'react';
import { Button, Box, Typography, Stack, IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Sync as SyncIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';

import RedisListExpand from '../components/RedisListExpand';

import { RedisExpandItem, RedisExpandItemDtl } from '@/lib/types/redis';
import { redisService } from '@/lib/api/services/redisService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import { COLORS } from '@/lib/theme';
import { TENANT_ID } from '@/app/builder/layout';

interface SearchReq {
  search: string;
}

export default function Page() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [redisList, setRedisList] = useState<RedisExpandItem[]>([]);
  const [lastSync, setLastSync] = useState('');
  const [nextSync, setNextSync] = useState('');
  const { control, register, watch, handleSubmit /*, reset */ } =
    useForm<SearchReq>({
      defaultValues: {
        search: '',
      },
    });
  const formatDateTime = (value?: string) => {
    if (!value) return '';
    return value.replace('T', ' ').split('.')[0];
  };

  const onSearch = async () => {
    setLoading(true);
    try {
      const res = await redisService.getRedisSyncInfo();
      const payload = {
        ten_id: '',
        stg_id: '',
        sec_ofc_id: '',
      };
      const resRedis = await redisService.getRedisMateSynch(payload);
      const redisMateMap = new Map<string, any>();
      const redisMateTableSet = new Set<string>();
      resRedis?.data?.forEach((item: any) => {
        const key = `${item.redis_obj_mst_tb_nm}__${item.redis_obj_mst_key_cntn}`;

        const redisKey = item.redis_obj_mst_key_val;

        redisMateMap.set(key, redisKey);
        redisMateTableSet.add(item.redis_obj_mst_tb_nm);
      });

      const { data_dt, data_grp, data_mst } = res;
      const last_sync = data_dt[0].redis_sync_exec_dt;
      const next_sync = data_dt[0].redis_sync_next_exec_dt;

      const redisExpandList: RedisExpandItem[] = data_grp.map((grp) => {
        const mstList = data_mst.filter(
          (m) => m.redis_obj_mst_tb_nm === grp.redis_obj_mst_tb_nm,
        );

        const allDetails: RedisExpandItemDtl[] = mstList.map((mst) => {
          // const isDisplayMap = mst.is_display_map === 'Y';
          const mapKey = `${mst.redis_obj_mst_tb_nm}__${mst.redis_obj_mst_key_cntn}`;
          const redisSynchVal = redisMateMap.get(mapKey)
            ? redisMateMap.get(mapKey)
            : [];
          const redisKeys: string[] = redisSynchVal.map((item: any) => {
            return item.redis_key;
          });
          return {
            tbl_id: mst.redis_obj_mst_id,
            tbl_nm: mst.redis_obj_mst_tb_nm,
            mst_tp_cd: mst.redis_obj_mst_data_tp_cd,
            mst_tp_nm: '',
            mst_cntn: mst.redis_obj_mst_key_cntn,
            mst_des: mst.redis_obj_mst_des,
            use_yn: mst.use_yn,
            redis_key: redisKeys,
            redis_fld: [],
            change_type: redisSynchVal[0]?.change_type || '',
          };
        });
        const filteredDetails = allDetails.filter((d) =>
          redisMateTableSet.has(d.tbl_nm),
        );

        return {
          tbl_nm: grp.redis_obj_mst_tb_nm,
          tbl_count: filteredDetails.length,
          sync_yn: 'Y',
          last_sync: last_sync,
          next_sync: next_sync,
          details: filteredDetails,
        };
      });
      setRedisList(redisExpandList);
      setLastSync(' ' + formatDateTime(last_sync));
      setNextSync(' ' + formatDateTime(next_sync));
    } catch (err) {
      console.error(t('Search failed'), err);
    } finally {
      setLoading(false);
    }
  };

  const handleDataSync = async () => {
    setLoading(true);
    try {
      const payload = {
        ten_id: '',
        stg_id: '',
        sec_ofc_id: '',
      };

      await redisService.getRedisMateDataSynch(payload);

      await onSearch();
    } catch (err) {
      console.error(t('Data Sync failed'), err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    onSearch();
  }, []);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      <SearchArea onSubmit={handleSubmit(onSearch)}>
        <Stack direction="row" alignItems="center">
          <IconButton aria-label="delete" size="small">
            <SyncIcon fontSize="inherit" />
          </IconButton>
          <Typography variant="body2">{t('Last Sync:')} &nbsp;</Typography>
          <Typography variant="body2">{lastSync}</Typography>
        </Stack>
        <Stack direction="row" alignItems="center">
          <IconButton aria-label="delete" size="small">
            <SyncIcon fontSize="inherit" />
          </IconButton>
          <Typography variant="body2">{t('Next Sync:')} &nbsp;</Typography>
          <Typography variant="body2">{nextSync}</Typography>
        </Stack>
      </SearchArea>

      <Box
        display="flex"
        flexDirection="column"
        height="100%"
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        overflow="hidden"
        bgcolor="white"
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 1.5,
          }}
        >
          <Typography variant="body1" fontWeight="bold">
            {t('Data changed since Last Sync')}
          </Typography>
          <Button
            variant="text"
            startIcon={<SyncIcon />}
            size="small"
            sx={{ fontWeight: 'bold' }}
            onClick={handleDataSync}
          >
            {t('Data Sync')}
          </Button>
        </Box>

        <Box sx={{ height: '100%', overflowY: 'auto' }}>
          {redisList.map((item) => (
            <RedisListExpand
              key={item.tbl_nm}
              data={item}
              disabled={item.tbl_count === 0}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
