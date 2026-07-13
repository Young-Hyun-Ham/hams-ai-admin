'use client';

import { Box, Button, Stack, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import { useCallback, useEffect, useState } from 'react';
import { t } from 'i18next';
import { Add } from '@mui/icons-material';

import { ScheduleInfoCard } from './ScheduleInfoCard';
import SchedulePopup from './SchedulePopup';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import SectionArea from '@/components/common/SectionArea';
import useAlert from '@/lib/hooks/useAlert';
import {
  ScheduleDetail,
  ScheduleFormData,
  ScheduleRequest,
  ScheduleSearchParams,
  TaskResponse,
} from '@/lib/types/schedule';
import { scheduleService } from '@/lib/api/services/scheduleService';

export default function ScheduleManagementPage() {
  const [loading, setLoading] = useState(false);
  const { showAlert, showSnackbar, showConfirm } = useAlert();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [selected, setSelected] = useState<ScheduleFormData | undefined>(
    undefined,
  );
  const [schedules, setSchedules] = useState<ScheduleDetail[]>([]);
  const [taskOptions, setTaskOptions] = useState<TaskResponse[]>([]);

  const STATUS_COLORS = {
    Y: { bg: 'success.light', color: 'success.dark' },
    N: { bg: '#ffd6d6', color: 'error.main' },
  };
  const STATUS_OPTIONS = [
    {
      label: 'Active',
      value: 'Y',
      code: 'Active',
      chipColor: STATUS_COLORS.Y,
    },
    {
      label: 'Inactive',
      value: 'N',
      code: 'Inactive',
      chipColor: STATUS_COLORS.N,
    },
  ];
  const handleAddRow = () => {
    setSelected(undefined);
    setMode('add');
    setOpen(true);
  };
  // handle edit event
  const handleEditRow = (rowData: ScheduleDetail) => {
    const TARGET_KEYS = [
      'execution_type',
      'input_schedule_name',
      'schedule_name',
    ];
    const kwargs = rowData?.kwargs || {};
    const key_parameter_obj: any = {};
    const key_parameter_input_obj = { ...kwargs };
    TARGET_KEYS.forEach((k) => {
      if (k in kwargs) {
        key_parameter_obj[k] = kwargs[k];
        delete key_parameter_input_obj[k];
      }
    });

    setSelected({
      key: rowData.name,
      schedule_name: rowData.kwargs?.input_schedule_name ?? rowData.name,
      schedule_type: rowData.schedule.type,
      active: rowData.enabled,
      task: rowData.task,
      schedule: rowData.schedule.view,
      last_run_at: rowData.last_run_at,
      parameter: JSON.stringify((rowData.args || []).slice(0, 3)),
      parameter_input: JSON.stringify((rowData.args || []).slice(3)),
      key_parameter: JSON.stringify(key_parameter_obj),
      key_parameter_input: JSON.stringify(key_parameter_input_obj),

      execution:
        rowData.schedule?.type === 'interval'
          ? rowData.schedule.interval_seconds
          : 0,
      view: rowData.schedule.type == 'crontab' ? rowData.schedule.view : '',
      minute:
        rowData.schedule.type == 'crontab' ? rowData.schedule.minute : '0',
      hour: rowData.schedule.type == 'crontab' ? rowData.schedule.hour : '0',
      day_of_week:
        rowData.schedule.type == 'crontab' ? rowData.schedule.day_of_week : '*',
      day_of_month:
        rowData.schedule.type == 'crontab'
          ? rowData.schedule.day_of_month
          : '*',
      month_of_year:
        rowData.schedule.type == 'crontab'
          ? rowData.schedule.month_of_year
          : '*',
    });
    setMode('edit');
    setOpen(true);
  };

  const handleDeleteRow = useCallback(
    async (rowData: ScheduleDetail) => {
      try {
        const confirmed = await showConfirm(
          t('Un-scheduling'),
          t('Are you sure you want to Un-scheduling this Schedule?'),
        );
        if (!confirmed) return;
        setLoading(true);
        const res = await scheduleService.deleteSchedule(rowData.name); // your API endpoint
        showSnackbar('info', res.message);
        setSchedules(schedules.filter((item) => item.name !== rowData.name));
      } catch (error) {
        showSnackbar('error', 'Delete failed.');
        throw new Error('Failed to fetch');
      } finally {
        setLoading(false);
      }
    },
    [schedules, showConfirm, showSnackbar],
  );
  // event search form
  const { register, handleSubmit, setValue, watch, reset } =
    useForm<ScheduleSearchParams>({
      defaultValues: {
        scl_nm: '',
        use_yn: 'all',
      },
    });
  // handle clear event
  const handleClear = () => {
    const defaultValues: ScheduleSearchParams = {
      scl_nm: '',
      use_yn: 'all',
    };
    reset(defaultValues);
    onSubmit(defaultValues);
  };

  const fetchData = useCallback(async (data: ScheduleSearchParams) => {
    try {
      const res = await scheduleService.getSchedules(data); // your API endpoint
      setSchedules(Object.values(res));
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  // on submit search area
  const onSubmit = async (data: ScheduleSearchParams) => {
    setLoading(true);
    try {
      await fetchData(data);
    } catch (err) {
      showSnackbar('error', 'Something wrong!!!');
    } finally {
      setLoading(false);
    }
  };

  const isValid = useCallback(
    (data: ScheduleFormData): boolean => {
      if (data.schedule_name.trim() == '') {
        showAlert(
          'error',
          t('Missing required fields'),
          t('Schedule Name must not be empty.'),
        );
        return false;
      } else if (data.task.trim() == '') {
        showAlert(
          'error',
          t('Missing required fields'),
          t('Task must not be empty.'),
        );
        return false;
      } else if (data.schedule_type == 'interval' && data.execution < 1) {
        showAlert(
          'error',
          t('Missing required fields'),
          t('Schedule must not be empty.'),
        );
        return false;
      }
      try {
        data.parameter_input = data.parameter_input ?? '[]';
        const parsed = JSON.parse(data.parameter_input);
        if (!Array.isArray(parsed)) {
          showAlert(
            'error',
            t('Validate Error'),
            t(`Parameter must be an Array (e.g., ['1', '2'])`),
          );
          return false;
        }
      } catch (e) {
        showAlert(
          'error',
          t('Validate Error'),
          t(`Parameter must be an Array (e.g., ['1', '2'])`),
        );
        return false;
      }
      try {
        data.key_parameter_input = data.key_parameter_input ?? '{}';
        const parsed = JSON.parse(data.key_parameter_input);
        if (
          typeof parsed !== 'object' ||
          Array.isArray(parsed) ||
          parsed === null
        ) {
          showAlert(
            'error',
            t('Validate Error'),
            t(`Key Parameter must be an Object (e.g., {"key": "value"})`),
          );
          return false;
        }
      } catch (e) {
        showAlert(
          'error',
          t('Validate Error'),
          t(`Key Parameter must be an Object (e.g., {"key": "value"})`),
        );
        return false;
      }
      return true;
    },
    [showAlert],
  );

  const handleSaveSchedule = useCallback(
    async (data: ScheduleFormData) => {
      try {
        data.execution = Number(data.execution);
        if (isValid(data)) {
          const mode = data.key ? 'U' : 'C';
          if (mode == 'U') {
            const isFormDirty =
              JSON.stringify(selected) !== JSON.stringify(data);
            if (!isFormDirty) {
              showAlert('info', 'warning', t('No changes to save.'));
              return;
            }
          }
          setOpen(false);
          setLoading(true);
          let crontab = null;
          if (data.schedule_type == 'crontab') {
            crontab = {
              minute: data.minute,
              hour: data.hour,
              day_of_week: data.day_of_week,
              day_of_month: data.day_of_month,
              month_of_year: data.month_of_year,
            };
            data.execution = 0;
          }
          const schedule: ScheduleRequest = {
            name: data.schedule_name,
            task: data.task,
            interval_seconds: data.execution,
            crontab: crontab,
            args: JSON.parse(data.parameter_input ?? '[]'),
            kwargs: JSON.parse(data.key_parameter_input ?? '{}'),
            enabled: data.active,
            mode: mode,
          };
          const res = await scheduleService.upsertSchedule(schedule); // your API endpoint
          const searchParams: ScheduleSearchParams = {
            scl_nm: '',
            use_yn: 'all',
          };
          await fetchData(searchParams);
          showSnackbar('info', res.message);
        }
      } catch (error) {
        showSnackbar('error', t('Save failed'));
        throw new Error('Failed to fetch');
      } finally {
        setLoading(false);
      }
    },
    [fetchData, isValid, selected, showAlert, showSnackbar],
  );

  const getTaskOptions = useCallback(async () => {
    try {
      const res = await scheduleService.getTasks(); // your API endpoint
      setTaskOptions(res);
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  const loadAll = useCallback(
    async (tasks: any) => {
      setLoading(true);
      try {
        await Promise.all(tasks);
      } catch (err) {
        showSnackbar('error', t('Something wrong!!!'));
        setLoading(false);
      } finally {
        setLoading(false);
      }
    },
    [showSnackbar],
  );

  useEffect(() => {
    const defaultValues: ScheduleSearchParams = {
      scl_nm: '',
      use_yn: 'all',
    };
    loadAll([fetchData(defaultValues), getTaskOptions()]);
  }, [fetchData, getTaskOptions, loadAll]);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {/* Loading Spinner */}
      <AppLoadingOverlay loading={loading} />

      {/* Search */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Schedule Name')}
          sx={{ minWidth: 320 }}
          size="small"
          maxLengthInput={20}
          placeholder={t('Please enter Schedule Name')}
          {...register('scl_nm')}
        />
        <MultiSelectWithLabel
          label={t('Status')}
          size="small"
          sx={{ minWidth: 160 }}
          value={watch('use_yn') ?? ''}
          options={STATUS_OPTIONS}
          isChip="Y"
          {...register('use_yn')}
        />
      </SearchArea>
      <SectionArea>
        <Stack
          direction={'row'}
          justifyContent={'space-between'}
          alignItems={'center'}
          mb={0.5}
          sx={{ flexShrink: 0 }}
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('Schedule')}
            <Box component="span">({schedules.length})</Box>
          </Typography>
          <Button
            variant="text"
            onClick={() => handleAddRow()}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '13px',
              color: '#5E5ADB',
              '&:hover': {
                borderColor: '#c7c7c7',
                backgroundColor: '#f8f9fa',
              },
            }}
          >
            <Add sx={{ mr: '8px' }} /> {t('Add Data')}
          </Button>
        </Stack>
        <Box component="div" sx={{ overflowY: 'scroll' }}>
          {schedules &&
            schedules.map((item, index) => (
              <ScheduleInfoCard
                key={item.name} // TODO need to change to id
                schedule_name={item.name}
                active={item.enabled}
                task={item.task}
                schedule={item.schedule.view}
                schedule_type={item.schedule.type}
                last_run_at={item.last_run_at}
                parameter={JSON.stringify(item.args)}
                key_parameter={JSON.stringify(item.kwargs)}
                execution={item.total_run_count}
                view={item.schedule.view}
                minute={item.schedule.minute}
                hour={item.schedule.hour}
                day_of_week={item.schedule.day_of_week}
                day_of_month={item.schedule.day_of_month}
                month_of_year={item.schedule.month_of_year}
                onEdit={() => handleEditRow(item)}
                onDelete={() => handleDeleteRow(item)}
              />
            ))}
        </Box>
        {open && (
          <SchedulePopup
            open={open}
            mode={mode}
            initialData={selected ?? undefined}
            taskOptionData={taskOptions}
            onClose={() => setOpen(false)}
            onSave={(data) => {
              handleSaveSchedule(data);
            }}
          />
        )}
      </SectionArea>
    </Box>
  );
}
