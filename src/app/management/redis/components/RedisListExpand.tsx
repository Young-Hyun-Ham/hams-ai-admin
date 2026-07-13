'use client';
import React, { useState, useEffect } from 'react';
import {
  Button,
  Box,
  Typography,
  Chip,
  AccordionDetails,
  Grid,
  Stack,
  TextField,
  Accordion,
  AccordionSummary,
  IconButton,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Folder,
  FolderOpen,
  BorderColor,
  VisibilityOutlined,
  VisibilityOffOutlined,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/lib/theme';
import { RedisExpandItem, RedisExpandItemDtl } from '@/lib/types/redis';
import { redisService } from '@/lib/api/services/redisService';

export const stringToHexColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 6) - hash);
  }

  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += ('00' + value.toString(16)).substr(-2);
  }

  return color + '33';
};

interface RedisListExpandProps {
  data: RedisExpandItem;
  onEdit?: (data: RedisExpandItemDtl) => void;
  disabled?: boolean;
}

const RedisListExpand = ({
  data,
  onEdit,
  disabled = false,
}: RedisListExpandProps) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState<string | false>('panel0');

  const handleChange =
    (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
      setExpanded(newExpanded ? panel : false);
    };

  return (
    <Accordion
      expanded={expanded === 'panel1'}
      onChange={handleChange('panel1')}
      disabled={disabled}
      sx={{
        backgroundColor: COLORS.grey[100],
        '& .MuiCollapse-wrapper, & .MuiAccordion-region': {
          height: '100%',
        },
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-controls="panel1-content"
        id="panel1-header"
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {expanded === 'panel1' ? (
            <FolderOpen
              sx={{ fontSize: '40px', color: COLORS.agent.api.main }}
            />
          ) : (
            <Folder sx={{ fontSize: '40px' }} />
          )}
          <Typography variant="body1" fontWeight="bold">
            {data.tbl_nm}
          </Typography>
          <Chip
            size="small"
            label={data.tbl_count}
            sx={{
              borderRadius: '40px',
              color: 'white',
              backgroundColor: 'gray',
            }}
          />
        </Box>
      </AccordionSummary>
      {data.sync_yn === 'Y'
        ? data.details.map((detail) => (
            <SynchronizeDetailItem key={detail.tbl_id} data={detail} />
          ))
        : data.details.map((detail) => (
            <BodySectionDetail
              key={detail.tbl_id}
              data={detail}
              onEdit={onEdit}
            />
          ))}
    </Accordion>
  );
};

const SectionWrap = ({
  isSync,
  children,
}: {
  isSync?: boolean;
  children: React.ReactNode;
}) => {
  return (
    <AccordionDetails
      sx={{ overflowY: 'auto', px: 1, pt: 1, pb: 0, ':last-child': { pb: 1 } }}
    >
      <Stack
        spacing={isSync ? 2 : 1}
        sx={{ backgroundColor: 'white', borderRadius: 4, p: 1 }}
      >
        {children}
      </Stack>
    </AccordionDetails>
  );
};

const BodySectionDetail = ({
  data,
  onEdit,
}: {
  data: RedisExpandItemDtl;
  onEdit?: (data: RedisExpandItemDtl) => void;
}) => {
  const { t } = useTranslation();
  const [isViewOpened, setViewOpened] = useState<boolean>(false);
  const [keyValues, setKeyValues] = useState<Record<string, string>>({});
  const [response, setResponse] = useState<any>(null);

  const getDataTypeStyle = (type: string) => {
    const map: Record<string, string> = {
      ST: '#1976D2',
      HA: '#7B1FA2',
      LT: '#F9A825',
      SE: '#00897B',
      SS: '#C2185B',
    };

    const color = map[type] || '#455A64';

    return {
      color,
      backgroundColor: color + '1A',
    };
  };
  const getUseYnStyle = (useYn: string) => {
    const color = useYn === 'Y' ? '#2E7D32' : '#E53935';
    return {
      color,
      backgroundColor: color + '1A',
    };
  };

  useEffect(() => {
    if (
      isViewOpened &&
      data.redis_key?.length &&
      Object.keys(keyValues).length === 0
    ) {
      const init: Record<string, string> = {};
      data.redis_key.forEach((k) => {
        init[k] = '';
      });
      setKeyValues(init);
    }
  }, [isViewOpened, data.redis_key, keyValues]);

  const isValid = Object.values(keyValues).every((v) => v.trim() !== '');

  const handleSearch = async () => {
    try {
      const payload = {
        redis_data_type: data.mst_tp_cd,
        redis_key_template: data.mst_cntn,
        key_values: keyValues,
      };

      const res = await redisService.retrieveRedisMate(payload);
      setResponse(res);
    } catch (err) {
      console.error(err);
      setResponse({ error: 'Call failed' });
    }
  };

  return (
    <SectionWrap>
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Stack
          direction="row"
          spacing={1}
          sx={{ height: '30px', alignItems: 'center' }}
        >
          <Chip
            label={data.mst_tp_nm}
            sx={{
              borderRadius: 1,
              height: '24px',
              ...getDataTypeStyle(data.mst_tp_cd),
            }}
          />
          <Stack direction="column">
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" fontWeight="bold">
                {data.mst_cntn}
              </Typography>
              <Chip
                label={data.use_yn === 'Y' ? t('Active') : t('Inactive')}
                sx={{
                  borderRadius: 1,
                  height: '24px',
                  ...getUseYnStyle(data.use_yn),
                }}
              />
            </Stack>
            <Typography variant="caption" color={COLORS.blueGrey[400]}>
              {data.tbl_id}
            </Typography>
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1}>
          <IconButton
            aria-label="edit"
            size="small"
            sx={{ p: 0 }}
            onClick={() => {
              onEdit?.(data);
            }}
          >
            <BorderColor sx={{ fontSize: '30px' }} />
          </IconButton>
          <Button
            sx={() => {
              if (isViewOpened)
                return {
                  backgroundColor: COLORS.agent.pim.main + '80',
                  color: COLORS.indigo[900],
                };
              return {};
            }}
            variant={isViewOpened ? 'contained' : 'outlined'}
            startIcon={
              isViewOpened ? <VisibilityOffOutlined /> : <VisibilityOutlined />
            }
            onClick={() => {
              setViewOpened(!isViewOpened);
            }}
          >
            {t('View')}
          </Button>
        </Stack>
      </Stack>
      <Typography variant="body2" sx={{ pl: 2 }}>
        {data.mst_des}
      </Typography>
      <Grid
        container
        spacing={1}
        sx={{ backgroundColor: COLORS.grey[300], p: 1, borderRadius: 2 }}
      >
        <Grid size={6}>
          <Typography variant="body2" fontWeight="bold">
            {t('Key Columns')}
          </Typography>
        </Grid>
        <Grid size={6}>
          <Typography variant="body2" fontWeight="bold">
            {t('Fields')}
          </Typography>
        </Grid>
        <Grid size={6} gap={2}>
          <Stack gap={1} sx={{ flexFlow: 'row wrap' }}>
            {data.redis_key?.map((key) => (
              <Chip
                label={key}
                key={key}
                sx={{ height: '20px', fontSize: '12px', borderRadius: 1 }}
              />
            ))}
          </Stack>
        </Grid>
        <Grid size={6}>
          <Stack gap={1} sx={{ flexFlow: 'row wrap' }}>
            {data.redis_fld?.map((key) => (
              <Chip
                label={key}
                key={key}
                sx={{ height: '20px', fontSize: '12px', borderRadius: 1 }}
              />
            ))}
          </Stack>
        </Grid>
      </Grid>
      {/* View Expand Search */}
      {isViewOpened && (
        <Stack spacing={1}>
          <Typography variant="body2" fontWeight="bold">
            {t('Call Test')}
          </Typography>
          <Grid container spacing={2} sx={{ justifyContent: 'space-between' }}>
            <Grid size="grow">
              <Stack gap={1} sx={{ flexFlow: 'row wrap', pl: 2 }}>
                {data.redis_key?.map((key) => (
                  <Stack key={key} direction="row" spacing={1}>
                    <Typography variant="body2" fontWeight="bold">
                      {key}:{' '}
                    </Typography>
                    <TextField
                      size="small"
                      value={keyValues[key] || ''}
                      onChange={(e) =>
                        setKeyValues((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                    />
                  </Stack>
                ))}
              </Stack>
            </Grid>
            <Grid size={1}>
              <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                <Button disabled={!isValid} onClick={handleSearch}>
                  {t('Search')}
                </Button>
              </Stack>
            </Grid>
          </Grid>
          <Typography variant="body2" fontWeight="bold">
            {t('Response Review')}
          </Typography>
          <RedisResponseText>
            {response ? JSON.stringify(response, null, 2) : ' '}
          </RedisResponseText>
        </Stack>
      )}
    </SectionWrap>
  );
};

const RedisChip = styled(Chip)(() => ({
  height: '24px',
  fontSize: '12px',
  fontWeight: 'bold',
  borderRadius: 4,
}));

const RedisResponseText = ({ children }: { children: React.ReactNode }) => {
  return (
    <Box
      sx={{
        width: '100%',
        p: 1,
        color: 'orange',
        backgroundColor: 'black',
        borderRadius: 2,
        mx: 2,
      }}
    >
      <Typography sx={{ whiteSpace: 'pre-wrap' }} variant="body2">
        {children}
      </Typography>
    </Box>
  );
};

interface SynchronizeDetailProps {
  data: RedisExpandItemDtl;
}

const SynchronizeDetailItem = ({ data }: SynchronizeDetailProps) => {
  const { t } = useTranslation();
  return (
    <SectionWrap isSync={true}>
      <Stack
        alignItems="start"
        spacing={1}
        sx={{ '& :nth-child(2)': { px: 2 } }}
      >
        <RedisChip
          label={`${data.change_type === 'I' ? t('INSERT') : t('UPDATE')}`}
          sx={{
            height: '32px',
            fontSize: '16px',
            fontWeight: 'bold',
            backgroundColor: `${data.change_type === 'I' ? COLORS.agent.api.main + '40' : COLORS.indigo[900] + '40'}`,
            color: `${data.change_type === 'I' ? COLORS.agent.api.main : COLORS.indigo[900]}`,
          }}
        />
        <Stack alignItems="start" spacing={1} width="100%">
          <RedisChip label="Key pattern" />
          <Typography variant="body2" fontWeight="bold">
            {data.mst_cntn}
          </Typography>

          <RedisChip
            label={`${data.change_type === 'I' ? t('Insert List') : t('Update List')} (${data.mst_des})`}
          />
          <RedisResponseText>
            {data.redis_key?.length
              ? data.redis_key.map((key, i) => (
                  <React.Fragment key={i}>
                    {key}
                    <br />
                  </React.Fragment>
                ))
              : ' '}
          </RedisResponseText>
        </Stack>
      </Stack>
    </SectionWrap>
  );
};

const SynchronizeDetail = ({ items }: { items: SynchronizeDetailProps[] }) => {
  return (
    <SectionWrap isSync={true}>
      {items.map((e, i) => (
        <SynchronizeDetailItem key={i} {...e} />
      ))}
    </SectionWrap>
  );
};

export default RedisListExpand;
