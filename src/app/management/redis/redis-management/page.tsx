'use client';
import React, { useEffect, useState } from 'react';
import { Button, Box, IconButton, Popover, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Add, InfoOutlined } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';

import useOpenRedisPopup from '../components/popupAddData';
import RedisListExpand from '../components/RedisListExpand';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { redisService } from '@/lib/api/services/redisService';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { DetailCodeRes } from '@/lib/types/commonCode';
import {
  RedisExpandItem,
  RedisExpandItemDtl,
  TableInfo,
} from '@/lib/types/redis';
import { COLORS } from '@/lib/theme';

const ACTIVE_YN = [
  {
    label: 'Active',
    value: 'Y',
    code: 'Active',
  },
  {
    label: 'Inactive',
    value: 'N',
    code: 'Inactive',
  },
];

type DataType = DetailCodeRes & {
  key: string;
  value: string;
  label: string;
  code: string;
};
interface SearchReq {
  tbl_nm: string;
  data_tp: string;
  use_yn: string;
}

type PopupExtraData = {
  tbl_lst: TableInfo[];
  data_tp_lst: DataType[];
};
type PopupPayload = {
  mode: 'ADD' | 'EDIT';
  initialData?: RedisExpandItem;
  extraData: PopupExtraData;
};

export default function Page() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [dataTypes, setDataTypes] = useState<DataType[]>([]);
  const [tableList, setTableList] = useState<string[]>([]);
  const [redisList, setRedisList] = useState<RedisExpandItem[]>([]);

  // Popover state
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const handlePopoverOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handlePopoverClose = () => {
    setAnchorEl(null);
  };
  const popoverOpen = Boolean(anchorEl);
  const popoverId = popoverOpen ? 'redis-guide-popover' : undefined;
  const { control, register, watch, handleSubmit /*, reset */ } =
    useForm<SearchReq>({
      defaultValues: {
        tbl_nm: '',
        data_tp: 'all',
        use_yn: 'Y',
      },
    });

  const { open } = useOpenRedisPopup();

  const loadTableList = async () => {
    setLoading(true);
    try {
      const res = (await redisService.getTableList()) as {
        datas?: string[];
      };
      const rows = Array.isArray(res) ? res : (res?.datas ?? []);
      setTableList(rows);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTableList();
  }, []);

  const handleOpenPopup = async () => {
    open({
      mode: 'ADD',
      extraData: {
        tbl_lst: tableList,
        data_tp_lst: dataTypes,
      },
      onSaved: () => {
        handleSubmit(onSearch)();
      },
    });
  };
  const handleEditPopup = async (item: RedisExpandItemDtl) => {
    open({
      mode: 'EDIT',
      initialData: item,
      extraData: {
        tbl_lst: tableList,
        data_tp_lst: dataTypes,
      },
      onSaved: () => {
        handleSubmit(onSearch)();
      },
    });
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const response = await commonCodeService.getDetailCodeList('ICD00032');
        const resutlMap = response.map((e) => {
          return {
            ...e,
            key: e.intg_cd_val_cntn,
            value: e.intg_cd_val_cntn || '',
            label: e.intg_cd_val_des || '',
            code: e.intg_cd_val_des || '',
          };
        });
        setDataTypes([...resutlMap]);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const onSearch = async (data: SearchReq) => {
    setLoading(true);
    try {
      const res = await redisService.getRedisInfo(
        data.tbl_nm,
        data.data_tp,
        data.use_yn,
      );

      const { data_grp, data_mst, data_key, data_fld } = res;
      const redisExpandList: RedisExpandItem[] = data_grp.map((grp) => {
        const mstList = data_mst.filter(
          (m) => m.redis_obj_mst_tb_nm === grp.redis_obj_mst_tb_nm,
        );

        const details: RedisExpandItemDtl[] = mstList.map((mst) => {
          const keys = data_key
            .filter((k) => k.redis_obj_key_id === mst.redis_obj_mst_id)
            .sort(
              (a, b) =>
                Number(a.redis_obj_key_seq) - Number(b.redis_obj_key_seq),
            )
            .map((k) => k.redis_obj_key_nm);

          const fields = data_fld
            .filter((f) => f.redis_obj_fld_id === mst.redis_obj_mst_id)
            .sort(
              (a, b) =>
                Number(a.redis_obj_fld_seq) - Number(b.redis_obj_fld_seq),
            )
            .map((f) => f.redis_obj_fld_nm);

          return {
            tbl_id: mst.redis_obj_mst_id,
            tbl_nm: mst.redis_obj_mst_tb_nm,
            mst_tp_cd: mst.redis_obj_mst_data_tp_cd,
            mst_tp_nm: mst.intg_cd_val_des,
            mst_cntn: mst.redis_obj_mst_key_cntn,
            mst_des: mst.redis_obj_mst_des,
            use_yn: mst.use_yn,
            redis_key: keys,
            redis_fld: fields,
          };
        });

        return {
          tbl_nm: grp.redis_obj_mst_tb_nm,
          tbl_count: grp.redis_obj_mst_tb_count,
          sync_yn: 'N',
          last_sync: '',
          next_sync: '',
          details,
        };
      });
      setRedisList(redisExpandList);
    } catch (err) {
      console.error(t('Search failed'), err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      <SearchArea onSubmit={handleSubmit(onSearch)} onReset={() => {}}>
        <InputWithLabel
          label={t('Table')}
          size="small"
          placeholder={t('Please enter your search term')}
          sx={{ minWidth: 100 }}
          {...register('tbl_nm')}
        />
        <Controller
          name="data_tp"
          control={control}
          render={({ field }) => (
            <MultiSelectWithLabel
              label={t('Data Type')}
              size="small"
              options={dataTypes}
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              sx={{ minWidth: 160 }}
              hasCode="N"
              isChip="N"
            />
          )}
        />
        <MultiSelectWithLabel
          label={t('Active Yn')}
          size="small"
          sx={{ minWidth: 160 }}
          value={watch('use_yn') ?? ''}
          options={ACTIVE_YN}
          isChip="N"
          {...register('use_yn')}
        />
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
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              size="small"
              sx={{ p: 0, mr: 1 }}
              onClick={handlePopoverOpen}
              aria-describedby={popoverId}
            >
              <InfoOutlined fontSize="small" color="info" />
            </IconButton>
            <Popover
              id={popoverId}
              open={popoverOpen}
              anchorEl={anchorEl}
              onClose={handlePopoverClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
            >
              <Box sx={{ p: 2, fontSize: '14px', maxWidth: 600 }}>
                <Typography
                  variant="subtitle2"
                  fontWeight="bold"
                  sx={{ mb: 1 }}
                >
                  Redis Data Upload Guide
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2, '& li': { mb: 0.5 } }}>
                  <li>
                    <strong>Hash:</strong> Multiple fields can be selected, and
                    their values are stored in <strong>JSON format</strong>.
                  </li>
                  <li>
                    <strong>String:</strong> Only one field can be selected. If
                    multiple values match the selected condition,{' '}
                    <strong>only the first value</strong> is stored in memory.
                  </li>
                  <li>
                    <strong>List:</strong> Stores multiple values corresponding
                    to the selected field for the key.{' '}
                    <strong>Duplicate values are allowed</strong> and stored in
                    order.
                  </li>
                  <li>
                    <strong>Set:</strong> Similar to List, but{' '}
                    <strong>duplicate values are not allowed</strong>.
                  </li>
                  <li>
                    <strong>Sorted Set:</strong> Two fields must be selected.{' '}
                    <strong>One of the fields must contain numeric data</strong>{' '}
                    to be used as the score.
                  </li>
                </Box>
              </Box>
            </Popover>
          </Box>
          <Button
            variant="text"
            startIcon={<Add />}
            size="small"
            sx={{ fontWeight: 'bold' }}
            onClick={handleOpenPopup}
          >
            {t('ADD DATA')}
          </Button>
        </Box>

        <Box sx={{ height: '100%', overflowY: 'auto' }}>
          {redisList.map((item) => (
            <RedisListExpand
              key={item.tbl_nm}
              data={item}
              onEdit={(detail) => handleEditPopup(detail)}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
