'use client';
import React, {
  useImperativeHandle,
  forwardRef,
  useRef,
  useState,
  useEffect,
} from 'react';
import {
  List,
  ListItemButton,
  ListItemText,
  Button as MuiButton,
  Box,
  IconButton,
  Typography,
  Divider as MuiDivider,
  Grid,
  Switch,
  Stack,
  TextField,
  TypographyProps,
} from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { useTranslation } from 'react-i18next';

import useAlert from '@/lib/hooks/useAlert';
import { DetailCodeRes } from '@/lib/types/commonCode';
import { RedisExpandItemDtl, ColumnInfo, TableInfo } from '@/lib/types/redis';
import { redisService } from '@/lib/api/services/redisService';
import { COLORS } from '@/lib/theme';
import Tooltip from '@mui/material/Tooltip';

interface AddRedisDataHandle {
  save: () => Promise<{
    result: number;
    payload: {
      tbl_nm: string;
      tp_cd: string;
      cntn: string;
      key_lst: string;
      fld_lst: string;
    };
  }>;
}

const CSS_ITEM_BG = '#fdecea';
const CSS_ITEM_BORDER = COLORS.error.main;
const CSS_ITEM_DATATYPE_SX = {
  '& .Mui-selected, & .Mui-selected:hover': {
    backgroundColor: CSS_ITEM_BG,
    border: `1px solid ${CSS_ITEM_BORDER}`,
    borderRadius: 1,
  },
};
const CSS_ITEM_SX = {
  '&.Mui-selected, &.Mui-selected:hover': {
    backgroundColor: CSS_ITEM_BG,
  },
};

const TEMP_TABLES = [
  'nx_dmn_tag',
  'nx_dmn_tag_synm',
  'nx_docu_chnk',
  'nx_intg_cd',
];

const Title = ({ children }: React.PropsWithChildren<TypographyProps>) => (
  <Typography variant="subtitle1" fontWeight="bold" component="h2">
    {children}
  </Typography>
);

const Divider = () => (
  <MuiDivider orientation="vertical" flexItem sx={{ mx: 1 }} />
);

const SelectList = ({
  selectedValue,
  setSelectedValue,
  list,
  type,
}: {
  selectedValue: string | string[];
  setSelectedValue: React.Dispatch<React.SetStateAction<string | string[]>>;
  list: string[];
  type?: 'NORMAL' | 'MULTI';
}) => {
  const handleListItemClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    value: string,
  ) => {
    if (type === 'MULTI') {
      const arr = Array.isArray(selectedValue) ? selectedValue : [];

      if (arr.includes(value)) {
        setSelectedValue(arr.filter((e) => e !== value));
      } else {
        setSelectedValue([...arr, value]);
      }
    } else {
      setSelectedValue(value);
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        maxWidth: 360,
        bgcolor: 'background.paper',
        overflow: 'auto',
        '& .MuiListItemText-root': {
          m: 0,
        },
        '& .MuiButtonBase-root': {
          p: 0,
          //backgroundColor: COLORS.action.focus,
          fontSize: 13,
          paddingLeft: `10px`,
        },
        '& .MuiList-root': {
          px: 1,
          py: 0,
        },
        '& .Mui-selected, & .Mui-selected:hover': {
          backgroundColor: `${CSS_ITEM_BG} !important`,
        },
      }}
    >
      {list.map((e, i) => (
        <List component="nav" key={i}>
          <ListItemButton
            sx={CSS_ITEM_DATATYPE_SX}
            selected={
              type === 'MULTI'
                ? Array.isArray(selectedValue) && selectedValue.includes(e)
                : selectedValue === e
            }
            onClick={(event) => handleListItemClick(event, e)}
          >
            <ListItemText primary={e} />
          </ListItemButton>
        </List>
      ))}
    </Box>
  );
};

const AddRedis = forwardRef<
  AddRedisDataHandle,
  {
    mode: 'ADD' | 'EDIT';
    initialData?: RedisExpandItemDtl;
    extraData: {
      tbl_lst: string[];
      data_tp_lst: DataType[];
    };
  }
>(({ mode, initialData, extraData }, ref) => {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [selectedConditions, setSelectedConditions] = useState<
    string | string[]
  >([]);
  const [selectedData, setSelectedData] = useState<string | string[]>([]);
  const [selectedDataType, setSelectedDataType] = useState<string>('');
  const [tableList, setTableList] = useState<string[]>(TEMP_TABLES);
  const [filter, setFilter] = useState('');
  const [columnList, setColumnList] = useState<string[]>([]);
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [loadingTableInfo, setLoadingTableInfo] = useState(false);
  const [isInitializingEdit, setIsInitializingEdit] = useState(false);

  useEffect(() => {
    if (extraData?.tbl_lst?.length) {
      setTableList(extraData.tbl_lst);
    }
  }, [extraData.tbl_lst]);
  const filteredTable = Array.isArray(tableList)
    ? tableList.filter((item) =>
        item.toLowerCase().includes(filter.toLowerCase()),
      )
    : [];

  const [redisKey, setRedisKey] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);

  const handleFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilter(event.target.value);
  };

  const handleListItemClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    value: string,
  ) => {
    setSelectedDataType(value);
  };

  const fetchTableInfo = async (tableName: string) => {
    try {
      setLoadingTableInfo(true);
      const res = (await redisService.getColumnList(tableName)) as {
        datas?: ColumnInfo[];
      };
      const rows = Array.isArray(res) ? res : (res?.datas ?? []);
      const columnNames = rows.map((e: ColumnInfo) => e.column_name);
      setColumnList(columnNames);
      setColumns(rows);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTableInfo(false);
    }
  };

  useEffect(() => {
    if (mode === 'ADD') {
      setSelectedTable('');
      setSelectedConditions([]);
      setSelectedData([]);
      setSelectedDataType('');
      setColumnList([]);
      setRedisKey('');
      setDescription('');
      setActive(true);
    }

    if (mode === 'EDIT' && initialData) {
      setSelectedTable(initialData.tbl_nm);

      setIsInitializingEdit(true);
      fetchTableInfo(initialData.tbl_nm).then(() => {
        setSelectedConditions(initialData.redis_key);
        setSelectedData(initialData.redis_fld);
        setSelectedDataType(initialData.mst_tp_cd);
      });

      setRedisKey(initialData.mst_cntn);
      setDescription(initialData.mst_des);
      setActive(initialData.use_yn === 'Y');
    }
  }, [mode, initialData]);

  useEffect(() => {
    if (mode === 'EDIT' && initialData) {
      const elements = document.querySelectorAll('span');

      const target = Array.from(elements).find(
        (el) => el.innerText?.trim() === initialData.tbl_nm,
      );

      console.warn(initialData.tbl_nm);
      console.warn(target);

      target?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [mode, initialData]);

  useImperativeHandle(ref, () => ({
    save: async () => {
      const mst_id = mode === 'EDIT' && initialData ? initialData.tbl_id : '';

      const key_lst = Array.isArray(selectedConditions)
        ? selectedConditions.join(',')
        : '';

      const fld_lst = Array.isArray(selectedData) ? selectedData.join(',') : '';
      const result = await redisService.upsertRedisInfo(
        mst_id,
        selectedTable,
        key_lst,
        fld_lst,
        selectedDataType,
        redisKey,
        description,
        active ? 'Y' : 'N',
      );
      return {
        result,
        payload: {
          tbl_nm: selectedTable,
          tp_cd: selectedDataType,
          cntn: redisKey,
          key_lst,
          fld_lst,
        },
      };
    },
  }));

  const handleSelectTable = (tableName: string) => {
    if (tableName === selectedTable) return;

    setSelectedTable(tableName);
    setColumnList([]);
    setRedisKey(`${tableName}:`);

    fetchTableInfo(tableName);

    if (mode === 'ADD') {
      setSelectedConditions([]);
      setSelectedData([]);
      return;
    }

    if (mode === 'EDIT' && initialData) {
      if (tableName === initialData.tbl_nm) {
        setSelectedConditions(initialData.redis_key || []);
        setSelectedData(initialData.redis_fld || []);
        setSelectedDataType(initialData.mst_tp_cd || '');
        setRedisKey(initialData.mst_cntn || '');
        setDescription(initialData.mst_des);
        setActive(initialData.use_yn === 'Y');
        return;
      }

      setSelectedConditions([]);
      setSelectedData([]);
      setSelectedDataType('');
      setDescription('');
      setActive(true);
    }
  };

  const toggleConditionColumn = (col: string) => {
    setSelectedConditions((prev) => {
      const list = Array.isArray(prev) ? [...prev] : [];

      const index = list.indexOf(col);
      if (index >= 0) {
        list.splice(index, 1);
      } else {
        list.push(col);
      }

      const base = selectedTable ? `${selectedTable}:` : '';
      const wrappedCols = list.map((c) => `{${c}}`);
      const key = base + wrappedCols.join(':');
      setRedisKey(key);

      return list;
    });
  };

  const isNumericColumn = (col?: ColumnInfo) => {
    if (!col) return false;

    return ['int', 'bigint', 'float', 'decimal', 'numeric'].some((t) =>
      col.data_type?.toLowerCase().includes(t),
    );
  };

  const allowedDataTypes = React.useMemo(() => {
    const selectedCols = Array.isArray(selectedData) ? selectedData : [];
    if (selectedCols.length < 2) {
      return extraData.data_tp_lst.filter((e) => e.intg_cd_val_cntn !== 'SS');
    }

    if (selectedCols.length > 2) {
      return extraData.data_tp_lst.filter((e) => e.intg_cd_val_cntn === 'HA');
    }

    const hasNumeric = selectedCols.some((col) => {
      const colInfo = columns.find((c) => c.column_name === col);
      return isNumericColumn(colInfo);
    });

    return extraData.data_tp_lst.filter((e) =>
      hasNumeric
        ? ['HA', 'SS'].includes(e.intg_cd_val_cntn)
        : e.intg_cd_val_cntn === 'HA',
    );
  }, [selectedData, columns, extraData.data_tp_lst]);

  useEffect(() => {
    if (!allowedDataTypes.length) return;

    if (mode === 'EDIT' && isInitializingEdit) {
      setIsInitializingEdit(false);
      return;
    }

    if (
      !allowedDataTypes.some((e) => e.intg_cd_val_cntn === selectedDataType)
    ) {
      setSelectedDataType(allowedDataTypes[0].intg_cd_val_cntn);
    }
  }, [allowedDataTypes, selectedDataType]);

  const toggleSelectDataColumn = (col: string) => {
    setSelectedData((prev) => {
      const arr = Array.isArray(prev) ? [...prev] : [];

      if (arr.includes(col)) {
        return arr.filter((e) => e !== col);
      }

      return [...arr, col];
    });
  };

  AddRedis.displayName = 'AddRedis';

  return (
    <Grid container sx={{ height: '320px', flex: 1 }} ref={inputRef}>
      <Grid size={9} sx={{ height: '100%', minWidth: '500px' }}>
        <Stack sx={{ height: '100%' }} spacing={2}>
          <Stack direction="row" spacing={2}>
            <Title>{t('Key')}</Title>
            <TextField
              fullWidth
              value={redisKey}
              placeholder="Automatically entered when selected."
              disabled
            />
          </Stack>
          <Stack width="100%" height="100%" direction="row">
            <Box sx={{ height: '100%', display: 'flex', flex: 1 }}>
              <Stack spacing={1} sx={{ height: '100%', minWidth: 0, flex: 1 }}>
                <Title>1. {t('Choice Table')}</Title>
                <TextField onChange={handleFilterChange} fullWidth />
                <SelectList
                  selectedValue={selectedTable}
                  setSelectedValue={(value) => {
                    if (mode === 'EDIT') return;
                    handleSelectTable(value as string);
                  }}
                  list={filteredTable}
                />
              </Stack>
            </Box>
            <Divider />
            <Box sx={{ height: '100%', display: 'flex', minWidth: 0, flex: 1 }}>
              <Stack spacing={1} sx={{ height: '100%', minWidth: 0, flex: 1 }}>
                <Title>2. {t('Choice Conditions')}</Title>
                <Box sx={{ height: '100%', overflow: 'auto' }}>
                  <List dense disablePadding>
                    {columnList.map((col) => (
                      <ListItemButton
                        key={col}
                        dense
                        sx={{
                          minHeight: 20,
                          height: 20,
                          px: 1,
                          py: 0.25,
                          ...CSS_ITEM_SX,
                        }}
                        selected={
                          Array.isArray(selectedConditions) &&
                          selectedConditions.includes(col)
                        }
                        onClick={() => {
                          if (mode === 'EDIT') return;
                          toggleConditionColumn(col);
                        }}
                      >
                        <ListItemText
                          primary={col}
                          primaryTypographyProps={{
                            fontSize: 13,
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Box>
              </Stack>
            </Box>
            <Divider />
            <Box sx={{ height: '100%', display: 'flex', minWidth: 0, flex: 1 }}>
              <Stack spacing={1} sx={{ height: '100%', minWidth: 0, flex: 1 }}>
                <Title>3. {t('Choice Select Data')}</Title>
                <Box sx={{ height: '100%', overflow: 'auto' }}>
                  <List dense disablePadding>
                    {columnList.map((col) => (
                      <ListItemButton
                        key={col}
                        dense
                        sx={{
                          minHeight: 20,
                          height: 20,
                          px: 1,
                          py: 0.25,
                          ...CSS_ITEM_SX,
                        }}
                        selected={
                          Array.isArray(selectedData) &&
                          selectedData.includes(col)
                        }
                        onClick={() => toggleSelectDataColumn(col)}
                      >
                        <ListItemText
                          primary={col}
                          primaryTypographyProps={{
                            fontSize: 13,
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Box>
              </Stack>
            </Box>
          </Stack>
        </Stack>
      </Grid>
      <Grid
        size={3}
        sx={{ height: '100%', display: 'flex', flexDirection: 'row' }}
      >
        <Divider />
        <Box sx={{ height: '100%', overflowY: 'auto' }}>
          <Title>4. {t('Data Type')}</Title>
          <Box
            sx={{
              width: '100%',
              maxWidth: 360,
              bgcolor: 'background.paper',
              '& :not(:first-child)': {
                mt: 1,
              },
              '& .MuiListItemText-root': {
                m: 0,
              },
              '& .MuiButtonBase-root': {
                py: 0,
                backgroundColor: COLORS.action.focus,
                border: `none`,
              },
              '& .MuiList-root': {
                px: 1,
                py: 0,
              },
              '& .Mui-selected, & .Mui-selected:hover': {
                //backgroundColor: COLORS.error.light,
                backgroundColor: CSS_ITEM_BG,
                border: `1px solid ${CSS_ITEM_BORDER}`,
              },
            }}
          >
            {allowedDataTypes.map((e, i) => (
              <List component="nav" aria-label="Data Types" key={i}>
                <Tooltip
                  title={getTooltipContent(e.intg_cd_val_cntn)}
                  placement="right"
                >
                  <ListItemButton
                    sx={CSS_ITEM_DATATYPE_SX}
                    selected={selectedDataType === e.intg_cd_val_cntn}
                    onClick={(event) =>
                      handleListItemClick(event, e.intg_cd_val_cntn || '')
                    }
                  >
                    <ListItemText
                      primary={e.intg_cd_val_des}
                      primaryTypographyProps={{ fontSize: 13 }}
                      sx={{ fontSize: 13 }}
                    />
                  </ListItemButton>
                </Tooltip>
              </List>
            ))}
          </Box>
          <Title>5. {t('Description')}</Title>
          <TextField
            aria-label="description"
            multiline
            rows={6}
            placeholder={t('Description')}
            sx={{
              width: '100%',
              '& .MuiInputBase-root': { px: 0, py: 0.5 },
            }}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            <Title>6. {t('Active')}</Title>
            <Switch
              defaultChecked
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              inputProps={{ 'aria-label': 'ant design' }}
            />
          </Stack>
        </Box>
      </Grid>
    </Grid>
  );
});

const getTooltipContent = (type: string) => {
  switch (type) {
    case 'HA':
    case 'Hash':
      return 'Multiple fields can be selected, and their values are stored in JSON format.';
    case 'ST':
    case 'String':
      return 'Only one field can be selected. If multiple values match the selected condition, only the first value is stored in memory.';
    case 'LT':
    case 'List':
      return 'Stores multiple values corresponding to the selected field for the key. Duplicate values are allowed and stored in order.';
    case 'SE':
    case 'Set':
      return 'Similar to List, but duplicate values are not allowed.';
    case 'SS':
    case 'Sorted Set':
      return 'Two fields must be selected. One of the fields must contain numeric data to be used as the score.';
    default:
      return '';
  }
};

const Footer = ({
  handleSave,
  handleClose,
}: {
  handleSave: () => void;
  handleClose: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <Stack
      direction="row"
      sx={{ justifyContent: 'space-between', width: '100%' }}
    >
      <IconButton
        size="small"
        // onClick={onReset}
        sx={{
          width: 32,
          height: 32,
          border: 1,
          borderColor: COLORS.blueGrey[100],
          borderRadius: '50%',
        }}
      >
        <RestartAltIcon fontSize="small" />
      </IconButton>
      <Stack direction="row" spacing={1}>
        <MuiButton onClick={handleClose} variant="outlined">
          {t('CLOSE')}
        </MuiButton>
        <MuiButton onClick={handleSave}>{t('SAVE')}</MuiButton>
      </Stack>
    </Stack>
  );
};

type DataType = DetailCodeRes & {
  key: string;
  value: string;
  label: string;
  code: string;
};

type OpenPayload = {
  mode: 'ADD' | 'EDIT';
  initialData?: RedisExpandItemDtl;
  extraData: {
    tbl_lst: string[];
    data_tp_lst: DataType[];
  };
  onSaved?: () => void;
};

export default function useOpenRedisPopup() {
  const { t } = useTranslation();
  const childRef = useRef<AddRedisDataHandle>(null);
  const { showPopup: open, hidePopup: close } = useAlert();

  /*const handleSave = async () => {
    try {
      await childRef.current?.save();
      close();
    } catch (e) {
      console.error(e);
    }
  };

  const handleClose = () => {
    close();
  };
  */

  return {
    open: (payload: OpenPayload) => {
      const handleSave = async () => {
        try {
          const res = await childRef.current?.save();

          if (res?.result === 1) {
            await redisService.upsertRedisMate(
              payload.mode,
              res.payload.tbl_nm,
              res.payload.tp_cd,
              res.payload.cntn,
              res.payload.key_lst,
              res.payload.fld_lst,
            );
            payload.onSaved?.();
            close();
            return;
          }

          if (res?.result === 9) {
            alert(t('Redis data is duplicated, please change!'));
            return;
          }
        } catch (e) {
          console.error(e);
        }
      };

      const handleClose = () => {
        close();
      };

      open(
        payload.mode === 'ADD' ? t('Add Redis Data') : t('Edit Redis Data'),
        <AddRedis
          ref={childRef}
          mode={payload.mode}
          initialData={payload.initialData}
          extraData={payload.extraData}
        />,
        <Footer handleSave={handleSave} handleClose={handleClose} />,
      );
    },
  };
}
