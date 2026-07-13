import { Avatar, Box, Button, Slider, Stack, Typography } from '@mui/material';
import { ReactNode, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import InputWithLabel from '@/components/common/Input';
import PopupModal from '@/components/modal/PopupModal';
import NumberSpinner from '@/components/common/NumberSpinner';

interface ParameterSettings {
  sim: number;
  synMin: number;
  synMax: number;
  stdMin: number;
  stdMax: number;
  top: number;
}

const DEFAULT_SETTINGS: ParameterSettings = {
  sim: 0.85,
  synMin: 0.7,
  synMax: 0.85,
  stdMin: 0.5,
  stdMax: 0.7,
  top: 5,
};

const findVal = (res: any[], key: string, fallback: number): number => {
  const item = res.find((r: any) => r.intg_cd_val_cntn === key);
  if (!item?.intg_cd_val_des) return fallback;
  const parsed = parseFloat(item.intg_cd_val_des);
  return isNaN(parsed) ? fallback : parsed;
};

const Title = ({
  num,
  children,
  subtitle,
  grey,
}: {
  num: string;
  children: ReactNode;
  subtitle?: string;
  grey?: boolean;
}) => {
  return (
    <Stack spacing={0}>
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <Avatar
          sx={{
            width: 24,
            height: 24,
            bgcolor: grey ? 'grey.500' : 'primary.main',
            fontSize: '1rem',
            fontWeight: 'bold',
          }}
        >
          {num}
        </Avatar>
        <Typography variant="body2" fontWeight="bold">
          {children}
        </Typography>
      </Stack>
      {subtitle && (
        <Typography variant="caption" color="text.secondary" sx={{ pl: 3.5 }}>
          {subtitle}
        </Typography>
      )}
    </Stack>
  );
};

const Text = ({ children }: { children: ReactNode }) => {
  return (
    <Typography variant="caption" color="text.secondary">
      {children}
    </Typography>
  );
};

const Section = ({ children }: { children: ReactNode }) => (
  <Box
    sx={{
      border: '1px solid #e0e0e0',
      borderRadius: 1,
      p: 1,
    }}
  >
    {children}
  </Box>
);

const ReadonlyValueInput = ({ value }: { value: number }) => (
  <InputWithLabel
    disabled
    size="small"
    value={value.toFixed(2)}
    sx={{ width: '50px' }}
    inputProps={{
      sx: {
        textAlign: 'center',
        padding: '2px 4px',
      },
    }}
  />
);

const ParameterSettingsModal = ({
  open,
  setOpen,
}: {
  open: boolean;
  setOpen: (val: boolean) => void;
}) => {
  const { t } = useTranslation();
  const [values, setValues] = useState<ParameterSettings>(DEFAULT_SETTINGS);
  const [defaults, setDefaults] = useState<ParameterSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!open) return;

    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await commonCodeService.getDetailCodeList('ICD00041');

        const parsed: ParameterSettings = {
          sim: findVal(res, 'SIM', DEFAULT_SETTINGS.sim),
          synMin: findVal(res, 'SYN_MIN', DEFAULT_SETTINGS.synMin),
          synMax: findVal(res, 'SYN_MAX', DEFAULT_SETTINGS.synMax),
          stdMin: findVal(res, 'STD_MIN', DEFAULT_SETTINGS.stdMin),
          stdMax: findVal(res, 'STD_MAX', DEFAULT_SETTINGS.stdMax),
          top: findVal(res, 'TOP', DEFAULT_SETTINGS.top),
        };

        // Clamp SIM to slider range [0.85, 1.0]
        parsed.sim = Math.max(0.85, Math.min(1, parsed.sim));
        // Enforce fully continuous constraints after clamp
        parsed.synMax = parsed.sim;
        parsed.synMin = Math.max(0.7, Math.min(parsed.synMax, parsed.synMin));
        parsed.stdMax = parsed.synMin;
        parsed.stdMin = Math.max(0.5, Math.min(parsed.stdMax, parsed.stdMin));

        setValues(parsed);
        setDefaults(parsed);
      } catch (error) {
        console.error('Failed to fetch Parameter Settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, [open]);

  const updateValue = (key: keyof ParameterSettings, val: number) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      if (key === 'sim') {
        next.sim = Math.max(0.85, Math.min(1.0, val));
        next.synMax = next.sim; // Bind max of Setting 2 to sim
        if (next.synMin > next.synMax) {
          next.synMin = next.synMax;
        }
        next.stdMax = next.synMin; // Bind max of Setting 3 to synMin
        if (next.stdMin > next.stdMax) {
          next.stdMin = next.stdMax;
        }
      }
      return next;
    });
  };

  const handleRangeChange = (setting: 'syn' | 'std', newRange: number[]) => {
    const min = newRange[0];
    setValues((prev) => {
      const next = { ...prev };
      if (setting === 'syn') {
        next.synMin = Math.max(0.7, Math.min(prev.sim, min));
        next.synMax = prev.sim; // Strictly bind to Setting 1

        // Cascade to std
        next.stdMax = next.synMin;
        if (next.stdMin > next.stdMax) {
          next.stdMin = next.stdMax;
        }
      } else {
        next.stdMin = Math.max(0.5, Math.min(prev.synMin, min));
        next.stdMax = prev.synMin; // Strictly bind to Setting 2 min
      }
      return next;
    });
  };

  const handleReset = () => {
    setValues({ ...defaults });
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await commonCodeService.creUpdDetailCode([
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'SIM',
          intg_cd_val_cntn_new: 'SIM',
          intg_cd_val_des: values.sim.toString(),
          intg_cd_val_dsp_seq: 1,
          flag: 'U',
        },
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'TOP',
          intg_cd_val_cntn_new: 'TOP',
          intg_cd_val_des: values.top.toString(),
          intg_cd_val_dsp_seq: 2,
          flag: 'U',
        },
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'SYN_MIN',
          intg_cd_val_cntn_new: 'SYN_MIN',
          intg_cd_val_des: values.synMin.toString(),
          intg_cd_val_dsp_seq: 3,
          flag: 'U',
        },
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'SYN_MAX',
          intg_cd_val_cntn_new: 'SYN_MAX',
          intg_cd_val_des: values.synMax.toString(),
          intg_cd_val_dsp_seq: 4,
          flag: 'U',
        },
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'STD_MIN',
          intg_cd_val_cntn_new: 'STD_MIN',
          intg_cd_val_des: values.stdMin.toString(),
          intg_cd_val_dsp_seq: 5,
          flag: 'U',
        },
        {
          intg_cd_id: 'ICD00041',
          intg_cd_val_cntn: 'STD_MAX',
          intg_cd_val_cntn_new: 'STD_MAX',
          intg_cd_val_des: values.stdMax.toString(),
          intg_cd_val_dsp_seq: 6,
          flag: 'U',
        },
      ]);
      setDefaults({ ...values });
      setOpen(false);
    } catch (error) {
      console.error('Failed to save Parameter Settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const contentJsx = (
    <Stack spacing={1} width="450px" position="relative">
      {/* Setting 1: Chunk mapping threshold */}
      <Section>
        <Stack>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Title
              num="1"
              subtitle={`${values.sim.toFixed(2)} ${t('and above')}: ${t('Chunk mapping confirmed')}`}
            >
              {t('Chunk mapping threshold')}
            </Title>
            <ReadonlyValueInput value={values.sim} />
          </Stack>
          <Slider
            min={0.85}
            max={1}
            step={0.01}
            size="small"
            aria-label="chunk-mapping-threshold"
            value={values.sim}
            onChange={(_e, val) => updateValue('sim', val as number)}
            sx={{ my: 0 }}
          />
          <Stack
            direction="row"
            justifyContent="space-between"
            sx={{ mt: -0.5 }}
          >
            <Text>0.85</Text>
            <Text>1.0</Text>
          </Stack>
          <Text>
            {t(
              'Words with a similarity value greater than or equal to the setting value are confirmed as headword candidates.',
            )}
          </Text>
        </Stack>
      </Section>

      {/* Setting 2: Synonym recommendation threshold */}
      <Section>
        <Stack>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Title
              num="2"
              subtitle={`${values.synMin.toFixed(2)} – ${values.synMax.toFixed(2)}: ${t('Synonym recommended')}`}
            >
              {t('Synonym recommendation threshold')}
            </Title>
            <Stack direction="row" alignItems="center" spacing={0.25}>
              <ReadonlyValueInput value={values.synMin} />
              <Typography variant="caption" color="text.secondary">
                –
              </Typography>
              <ReadonlyValueInput value={values.synMax} />
            </Stack>
          </Stack>

          <Slider
            min={0.7}
            max={values.sim}
            step={0.01}
            size="small"
            aria-label="synonym-range"
            value={[values.synMin, values.synMax]}
            onChange={(_e, val) => handleRangeChange('syn', val as number[])}
            valueLabelDisplay="off"
            disableSwap
            sx={{ my: 0 }}
          />
          <Stack
            direction="row"
            justifyContent="space-between"
            sx={{ mt: -0.5 }}
          >
            <Text>0.70</Text>
            <Text>{values.sim.toFixed(2)}</Text>
          </Stack>

          <Text>
            {t(
              'Words with similarity values in this range are recommended as synonyms.',
            )}
          </Text>

          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ pt: 0.5, borderTop: '1px solid #f0f0f0' }}
          >
            <Box sx={{ flexShrink: 0 }}>
              <NumberSpinner
                value={values.top}
                onValueChange={(val) => {
                  if (val !== null) updateValue('top', val);
                }}
                min={1}
                max={10}
                size="small"
              />
            </Box>
            <Text>
              {t(
                'Limits the maximum number of suggested words displayed in the dropdown list. (1~10)',
              )}
            </Text>
          </Stack>
        </Stack>
      </Section>

      {/* Setting 3: Standard term recommendation threshold */}
      <Section>
        <Stack>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Title
              num="3"
              subtitle={`${values.stdMin.toFixed(2)} – ${values.stdMax.toFixed(2)}: ${t('Standard term recommended')}`}
            >
              {t('Standard term recommendation threshold')}
            </Title>
            <Stack direction="row" alignItems="center" spacing={0.25}>
              <ReadonlyValueInput value={values.stdMin} />
              <Typography variant="caption" color="text.secondary">
                –
              </Typography>
              <ReadonlyValueInput value={values.stdMax} />
            </Stack>
          </Stack>

          <Slider
            min={0.5}
            max={values.synMin}
            step={0.01}
            size="small"
            aria-label="standard-range"
            value={[values.stdMin, values.stdMax]}
            onChange={(_e, val) => handleRangeChange('std', val as number[])}
            valueLabelDisplay="off"
            disableSwap
            sx={{ my: 0 }}
          />
          <Stack
            direction="row"
            justifyContent="space-between"
            sx={{ mt: -0.5 }}
          >
            <Text>0.50</Text>
            <Text>{values.synMin.toFixed(2)}</Text>
          </Stack>

          <Text>
            {t(
              'Words with similarity values in this range are recommended as standard terms.',
            )}
          </Text>
        </Stack>
      </Section>
    </Stack>
  );

  const buttonAreaJsx = (
    <Stack direction="row" justifyContent="space-between" width="100%">
      <Button variant="outlined" size="small" onClick={handleReset}>
        {t('Reset')}
      </Button>
      <Stack direction="row" spacing={0.75}>
        <Button variant="outlined" size="small" onClick={handleCancel}>
          {t('Cancel')}
        </Button>
        <Button variant="contained" size="small" onClick={handleSave}>
          {t('Save')}
        </Button>
      </Stack>
    </Stack>
  );

  return loading ? (
    <AppLoadingOverlay loading={loading} />
  ) : (
    <PopupModal
      open={open}
      title={t('Parameter Settings')}
      message={contentJsx}
      onConfirm={handleSave}
      onCancel={handleCancel}
      confirmButton={buttonAreaJsx}
      options={{ size: 'md' }}
    />
  );
};

export default ParameterSettingsModal;
