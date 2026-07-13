import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  Radio,
  RadioGroup,
  FormControlLabel,
  Button,
  Box,
  MenuItem,
  IconButton,
  Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useState } from 'react';
import { t } from 'i18next';

import { ScheduleFormData, TaskResponse } from '@/lib/types/schedule';

interface SchedulePopupProps {
  open: boolean;
  mode: 'add' | 'edit';
  initialData?: ScheduleFormData;
  taskOptionData: TaskResponse[];
  onClose: () => void;
  onSave: (data: ScheduleFormData) => void;
}

const defaultData: ScheduleFormData = {
  active: true,
  schedule_name: '',
  task: '',
  schedule_type: 'interval',
  execution: 1,
  view: '0 8 * * *',
  minute: '0',
  hour: '8',
  day_of_week: '*',
  day_of_month: '*',
  month_of_year: '*',
  parameter: '[]',
  parameter_input: '[]',
  key_parameter: '{}',
  key_parameter_input: '{}',
  key: '',
  schedule: '',
  last_run_at: '',
};

const Row = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <Box
    display="grid"
    gridTemplateColumns="160px 1fr"
    alignItems="center"
    gap={2}
  >
    <Box fontWeight={500}>{label}</Box>
    {children}
  </Box>
);

const SchedulePopup = ({
  open,
  mode,
  initialData,
  taskOptionData,
  onClose,
  onSave,
}: SchedulePopupProps) => {
  const [form, setForm] = useState<ScheduleFormData>(
    initialData ?? defaultData,
  );

  const getMaxDay = (monthValue: number) => {
    if (!monthValue) return 31;

    if (monthValue === 2) return 29;

    const months30 = [4, 6, 9, 11];
    if (months30.includes(monthValue)) return 30;

    return 31;
  };

  const validateNumber = (value: string, min: number, max: number) => {
    if (!value) return '';
    const num = Number(value);
    if (isNaN(num) && value !== '*') return 'Must be a number or *';
    if ((num < min || num > max) && value !== '*')
      return `Value must be ${min} - ${max} or *`;
    return '';
  };

  const dayMax = getMaxDay(Number(form.day_of_month));

  const handleChange =
    (field: keyof ScheduleFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (field == 'execution') {
        if (!/^[1-9]\d*$/.test(e.target.value) && e.target.value) {
          return;
        }
      }
      setForm((prev) => ({
        ...prev,
        [field]:
          e.target.type === 'checkbox' ? e.target.checked : e.target.value,
      }));
    };

  return (
    <Dialog
      open={open}
      maxWidth="md"
      sx={{ '& .MuiPaper-root': { borderRadius: '24px' } }}
      fullWidth
    >
      <DialogTitle>
        {mode === 'edit' ? 'Modify Schedule' : 'Add Schedule'}
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent>
        <Box display="flex" flexDirection="column" gap={3}>
          {/* Active */}
          <Row label="Active">
            <Switch checked={form.active} onChange={handleChange('active')} />
          </Row>

          {/* Schedule Name */}
          <Row label={t('Schedule Name')}>
            <TextField
              fullWidth
              size="small"
              value={form.schedule_name}
              onChange={handleChange('schedule_name')}
              disabled={mode === 'edit'}
            />
          </Row>

          {/* Task */}
          <Row label={t('Task')}>
            <TextField
              select
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 32,
                  fontSize: 12,
                },

                '& .MuiSelect-select': {
                  display: 'flex',
                  alignItems: 'center',
                  height: '100%',
                  padding: '0 8px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                },
              }}
              fullWidth
              value={form.task}
              onChange={handleChange('task')}
            >
              {taskOptionData.map((item) => (
                <MenuItem value={item.name} key={item.name}>
                  {item.name}
                </MenuItem>
              ))}
            </TextField>
          </Row>

          {/* Schedule */}
          <Row label="Schedule">
            <Box>
              <RadioGroup
                row
                value={form.schedule_type}
                onChange={handleChange('schedule_type')}
              >
                <FormControlLabel
                  value="interval"
                  control={<Radio />}
                  label={t('Interval (Second)')}
                />
                <FormControlLabel
                  value="crontab"
                  control={<Radio />}
                  label={t('Crontab')}
                />
              </RadioGroup>

              {form.schedule_type === 'interval' && (
                <TextField
                  fullWidth
                  value={form.execution}
                  onChange={handleChange('execution')}
                  sx={{ mt: 1 }}
                />
              )}
              {form.schedule_type === 'crontab' && (
                <Box sx={{ display: 'flex', direction: 'row' }}>
                  <TextField
                    label={t('minute')}
                    value={form.minute}
                    onChange={handleChange('minute')}
                    sx={{ mt: 1, pr: 1 }}
                    error={!!validateNumber(form.minute, 0, 59)}
                    helperText={validateNumber(form.minute, 0, 59)}
                  />
                  <TextField
                    label={t('hour')}
                    value={form.hour}
                    onChange={handleChange('hour')}
                    sx={{ mt: 1, pr: 1 }}
                    error={!!validateNumber(form.hour, 0, 23)}
                    helperText={validateNumber(form.hour, 0, 23)}
                  />
                  <TextField
                    label={t('day of week')}
                    value={form.day_of_week}
                    onChange={handleChange('day_of_week')}
                    sx={{ mt: 1, pr: 1 }}
                    error={!!validateNumber(form.day_of_week, 1, 7)}
                    helperText={validateNumber(form.day_of_week, 1, 7)}
                  />
                  <TextField
                    label={t('day of month')}
                    value={form.day_of_month}
                    onChange={handleChange('day_of_month')}
                    sx={{ mt: 1, pr: 1 }}
                    error={!!validateNumber(form.day_of_month, 1, dayMax)}
                    helperText={validateNumber(form.day_of_month, 1, dayMax)}
                  />
                  <TextField
                    label={t('month of year')}
                    value={form.month_of_year}
                    onChange={handleChange('month_of_year')}
                    sx={{ mt: 1 }}
                    error={!!validateNumber(form.month_of_year, 1, 12)}
                    helperText={validateNumber(form.month_of_year, 1, 12)}
                  />
                </Box>
              )}
            </Box>
          </Row>

          {/* Parameter */}
          <Row label={t('Parameter')}>
            <Box>
              <TextField
                fullWidth
                size="small"
                multiline
                disabled
                minRows={1}
                value={form.parameter}
                onChange={handleChange('parameter')}
              />
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={3}
                value={form.parameter_input}
                onChange={handleChange('parameter_input')}
                sx={{ mt: 1 }}
              />
            </Box>
          </Row>

          {/* Key Parameter */}
          <Row label={t('Key Parameter')}>
            <Box>
              <TextField
                fullWidth
                size="small"
                disabled
                multiline
                minRows={3}
                value={form.key_parameter}
                // onChange={handleChange('key_parameter')}
              />
              <TextField
                fullWidth
                size="small"
                multiline
                minRows={3}
                value={form.key_parameter_input}
                onChange={handleChange('key_parameter_input')}
                sx={{ mt: 1 }}
              />
            </Box>
          </Row>
        </Box>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button variant="contained" onClick={() => onSave(form)}>
          {t('Save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SchedulePopup;
