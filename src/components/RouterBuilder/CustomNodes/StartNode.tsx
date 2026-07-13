'use client';

import { memo, useMemo, useState } from 'react';
import { Handle, Position } from 'reactflow';
import {
  Typography,
  Paper,
  Box,
  CircularProgress,
  Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CheckCircle, Error as ErrorIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { ColDef } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';

import { useRouterState } from '@/context/RouterContext';
import ConfirmModal from '@/components/modal/ConfirmModal';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import SectionArea from '@/components/common/SectionArea';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { Intent } from '@/lib/types/routerBuilder';

const PopupContent = ({
  setSelectedId,
}: {
  setSelectedId: (id: string) => void;
}) => {
  const { t } = useTranslation();
  const { intents } = useRouterState();
  const [intentList, setIntentList] = useState<Intent[]>(intents);
  const { register, getValues, setValue } = useForm<Intent>({
    defaultValues: {
      id: '',
      name: '',
      description: '',
    },
  });

  const columnDefs = useMemo<ColDef<Intent>[]>(
    () => [
      {
        field: 'id',
        headerName: t('Intetnt ID'),
        width: 200,
        editable: false,
      },
      {
        field: 'name',
        headerName: t('Intetnt Name'),
        flex: 1,
        editable: false,
      },
      // {
      //   field: 'description',
      //   headerName: t('Intetnt Description'),
      //   flex: 1,
      //   editable: false,
      // },
    ],
    [t],
  );

  const handleSearch = (e: any) => {
    e.preventDefault();
    const { id: id, name, description } = getValues();
    let result = [...intents];
    if (id)
      result = result.filter((e) =>
        e.id.toLowerCase().includes(id.toLowerCase()),
      );
    if (name)
      result = result.filter((e) =>
        e.name.toLowerCase().includes(name.toLowerCase()),
      );
    if (description)
      result = result.filter(
        (e) =>
          e?.description &&
          e.description.toLowerCase().includes(description.toLowerCase()),
      );
    setIntentList([...result]);
  };

  const handleReset = () => {
    setValue('id', '');
    setValue('name', '');
    setValue('description', '');
    setIntentList([...intents]);
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0 }}
    >
      <SearchArea onSubmit={handleSearch} onReset={handleReset}>
        <InputWithLabel
          label={t('Intent ID')}
          sx={{ minWidth: 100 }}
          size="small"
          placeholder={t('Enter Intent ID')}
          {...register('id')}
        />
        <InputWithLabel
          label={t('Intent Name')}
          sx={{ minWidth: 200 }}
          size="small"
          placeholder={t('Enter Intent Name')}
          {...register('name')}
        />
        {/* <InputWithLabel
          label={t('Intent Description')}
          sx={{ minWidth: 200 }}
          size="small"
          placeholder={t('Enter Intent Description')}
          {...register('description')}
        /> */}
      </SearchArea>
      <SectionArea sx={{ '& > div': { height: '300px !important' } }}>
        <AgGridReact<Intent>
          rowData={intentList}
          columnDefs={columnDefs}
          {...defaultGridOptions}
          pagination={false}
          rowSelection={{
            mode: 'singleRow',
            checkboxes: true,
            enableClickSelection: false,
          }}
          onSelectionChanged={(event) => {
            const selected = event.api.getSelectedRows();
            setSelectedId(selected?.[0]?.id || '');
          }}
          animateRows={true}
          context={{ highlightReadOnly: false }}
        />
      </SectionArea>
    </Box>
  );
};

const PopupSelectIntent = () => {
  const { t } = useTranslation();
  const { setIntentId, isOpenPoupIntent, setOpenPopupIntent } =
    useRouterState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <ConfirmModal
      open={isOpenPoupIntent}
      title={t('Select Intent')}
      message={<PopupContent setSelectedId={setSelectedId} />}
      onConfirm={() => {}}
      onCancel={() => {}}
      confirmButton={
        <>
          <Button
            variant="outlined"
            onClick={() => {
              setOpenPopupIntent(false);
            }}
          >
            {t('Cancel')}
          </Button>
          <Button
            onClick={() => {
              setOpenPopupIntent(false);
              if (selectedId) setIntentId(selectedId);
            }}
          >
            {t('Confirm')}
          </Button>
        </>
      }
      type="POPUP"
      options={{ size: '1000px' }}
    />
  );
};

const StartNode = ({
  data,
  selected,
}: {
  data: { label: string; runStatus?: string };
  selected?: boolean;
}) => {
  const { intentId } = useRouterState();
  const { t } = useTranslation();
  return (
    <Paper
      elevation={selected ? 4 : 1}
      sx={{
        position: 'relative',
        px: 3,
        py: 1.5,
        borderRadius: '8px',
        bgcolor: 'white',
        border: '2px solid',
        borderColor: selected ? 'primary.main' : '#e2e8f0',
        transition: 'all 0.2s ease-in-out',
        minWidth: 160,
        textAlign: 'center',
        boxShadow: selected
          ? '0 4px 12px rgba(37, 99, 235, 0.15)'
          : '0 1px 3px rgba(0,0,0,0.05)',
        '&:hover': {
          borderColor: 'primary.light',
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        },
      }}
    >
      {/* Execution Status Indicators */}
      {data.runStatus === 'success' && (
        <CheckCircle
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            color: '#10b981',
            bgcolor: 'white',
            borderRadius: '50%',
            fontSize: 24,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10,
          }}
        />
      )}
      {data.runStatus === 'error' && (
        <ErrorIcon
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            color: '#ef4444',
            bgcolor: 'white',
            borderRadius: '50%',
            fontSize: 24,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 10,
          }}
        />
      )}
      {data.runStatus === 'running' && (
        <Box
          sx={{
            position: 'absolute',
            top: -10,
            right: -10,
            bgcolor: 'white',
            borderRadius: '50%',
            p: 0.5,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            display: 'flex',
            zIndex: 10,
          }}
        >
          <CircularProgress size={16} thickness={5} />
        </Box>
      )}
      <Typography
        variant="caption"
        sx={{
          fontWeight: 800,
          color: 'primary.main',
          textTransform: 'uppercase',
          fontSize: '0.65rem',
          letterSpacing: '0.1em',
          display: 'block',
          mb: 0.5,
        }}
      >
        {t('Trigger')}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        <Typography variant="caption">{intentId}</Typography>
      </Box>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 8,
          height: 8,
          backgroundColor: '#cbd5e1',
          border: '2px solid white',
          bottom: -4,
        }}
      />
      <PopupSelectIntent />
    </Paper>
  );
};

export default memo(StartNode);
