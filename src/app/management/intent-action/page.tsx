'use client';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Card,
  CardContent,
  Grid,
  MenuItem,
  Select,
  TextField,
  Button,
  Paper,
  IconButton,
  Snackbar,
} from '@mui/material';
import AnchorIcon from '@mui/icons-material/Anchor';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import DirectionsBoatIcon from '@mui/icons-material/DirectionsBoat';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import { useTranslation } from 'react-i18next';
import { useState, useMemo, useEffect } from 'react';

import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import { COLORS } from '@/lib/theme';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import { DocumentService } from '@/lib/api/services/documentService';
import { intentService } from '@/lib/api/services/intentService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';
import { IntentActionInfo } from '@/lib/types/intent';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

type MenuItem = {
  id: string;
  code: string;
  name: string;
  level: number | string;
  parent_code: string | null;
  module?: string;
  stream?: string;
};

function Sidebar({
  menus,
  selected,
  onSelect,
}: {
  menus: MenuItem[];
  selected: string | null;
  onSelect: (code: string) => void;
}) {
  const { t } = useTranslation();
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);

  return (
    <Box
      sx={{
        width: !isMenuCollapsed ? { xs: '100%', md: '270px' } : '36px',
        minHeight: { xs: 'auto', md: '100%' },
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        borderRight: `1px solid ${COLORS.blueGrey[100]}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          py: 1,
          pr: 2,
          gap: 1.5,
          borderBottom: `1px solid ${COLORS.blueGrey[100]}`,
        }}
      >
        <IconButton onClick={() => setIsMenuCollapsed((prev) => !prev)}>
          {isMenuCollapsed ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
        </IconButton>
        <Typography
          fontSize={14}
          fontWeight={500}
          color="text.primary"
          sx={{
            transition: 'opacity 200ms ease, transform 200ms ease',
            opacity: isMenuCollapsed ? 0 : 1,
            transform: isMenuCollapsed ? 'translateX(-4px)' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {t(`INTENT BUILDER`)}
        </Typography>
      </Box>

      <Box sx={{ display: !isMenuCollapsed ? 'block' : 'none' }}>
        <List sx={{ display: 'flex', flexDirection: 'column' }}>
          {menus.map((item) => {
            const isActive = item.code === selected;
            return (
              <ListItem
                key={item.code}
                disablePadding
                sx={{ borderBottom: `1px solid ${COLORS.blueGrey[100]}` }}
              >
                <ListItemButton
                  onClick={() => onSelect(item.code)}
                  sx={{
                    bgcolor: isActive ? COLORS.blueGrey[100] : 'transparent',
                    '&:hover': {
                      bgcolor: isActive
                        ? COLORS.blueGrey[100]
                        : 'rgba(255,255,255,0.1)',
                    },
                    py: 1,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? 'white' : '#9CA3AF',
                      minWidth: '40px',
                    }}
                  >
                    <AnchorIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={t(item.name)}
                    primaryTypographyProps={{
                      fontSize: '14px',
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? 'white' : 'text.primary',
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>
    </Box>
  );
}

function ModuleSelect({
  modules,
  selectedModule,
  onSelect,
}: {
  modules: MenuItem[];
  selectedModule: MenuItem | null;
  onSelect: (mod: MenuItem) => void;
}) {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        flex: 1,
        p: 1,
        maxWidth: { xs: '100%', md: '350px' },
        overflow: 'auto',
      }}
    >
      <Typography
        variant="caption"
        fontWeight="bold"
        color="text.secondary"
        sx={{ letterSpacing: 1, mb: 1, display: 'block' }}
      >
        1 {t('SELECT MODULE')}
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {modules.map((mod, index) => {
          const isActive = selectedModule?.code === mod.code;
          return (
            <Card
              key={index}
              onClick={() => onSelect(mod)}
              elevation={0}
              sx={{
                border: '2px solid',
                borderColor: isActive ? '#2563EB' : '#E5E7EB',
                bgcolor: isActive ? '#EFF6FF' : 'white',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': { borderColor: '#2563EB' },
              }}
            >
              <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                <Typography
                  variant="subtitle1"
                  fontWeight="bold"
                  color="#111827"
                  px={0}
                >
                  {mod.name}
                </Typography>
                <Typography
                  variant="body2"
                  color="#6B7280"
                  sx={{ mt: 0.5, mb: 1.5, fontSize: '13px' }}
                >
                  {mod.name}
                </Typography>
                <Typography variant="caption" color="#3B82F6" fontWeight="500">
                  ID: {mod.module}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}

function ActionLogic({
  actions,
  targets,
  selectedTarget,
  onTargetChange,
  selectedAction,
  onActionChange,
  description,
  onDescriptionChange,
  intentCode,
}: {
  actions: { value: string; label: string }[];
  targets: { value: string; label: string }[];
  selectedTarget: string;
  onTargetChange: (val: string) => void;
  selectedAction: string;
  onActionChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  intentCode: string;
}) {
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleListItemClick = (index: number) => {
    setSelectedIndex(index);
  };

  return (
    <Box sx={{ flex: 2, p: 1, display: 'flex', flexDirection: 'column' }}>
      <Typography
        variant="caption"
        fontWeight="bold"
        color="text.secondary"
        sx={{ letterSpacing: 1, mb: 1, display: 'block' }}
      >
        2 {t('DEFINE ACTIONS & LOGIC')}
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 1,
          border: '1px solid #F3F4F6',
          borderRadius: '16px',
          bgcolor: '#FAFAFC',
          mb: 1,
          flex: 1,
          overflow: 'auto',
        }}
      >
        <Typography
          variant="subtitle2"
          fontWeight="bold"
          sx={{ mb: 1, color: '#374151' }}
        >
          {t('Select action to perform')}
        </Typography>

        <Grid container spacing={1} sx={{}}>
          {actions.map((action) => {
            const isActive = action.value === selectedAction;

            return (
              <Grid
                size={{ xs: 6, sm: 4 }}
                key={action.value}
                onClick={() => onActionChange(action.value)}
              >
                <Box
                  sx={{
                    border: '1px solid',
                    borderColor: isActive ? '#2563EB' : '#D1D5DB',
                    borderRadius: '8px',
                    p: 1.5,
                    textAlign: 'center',
                    bgcolor: 'white',
                    cursor: 'pointer',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    '&:hover': { borderColor: '#2563EB' },
                  }}
                >
                  <Typography
                    variant="caption"
                    color="#2563EB"
                    fontWeight="bold"
                  >
                    {action.value}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    sx={{ my: 0.5, color: '#111827' }}
                  >
                    {action.label}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="#9CA3AF"
                    sx={{ whiteSpace: 'pre-line', lineHeight: 1.2 }}
                  >
                    {action.label}
                  </Typography>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      </Paper>

      <Box sx={{ px: 1 }}>
        <Typography
          variant="subtitle2"
          fontWeight="bold"
          sx={{ mb: 1, color: '#374151' }}
        >
          {t('Detailed Definition')}
        </Typography>

        <Select
          fullWidth
          size="small"
          value={selectedTarget || ''}
          onChange={(e) => onTargetChange(e.target.value)}
          sx={{
            mb: 1,
            bgcolor: 'white',
            borderRadius: '8px',
            height: 32,
            fontSize: 12,
            '& .MuiSelect-select': {
              pl: 1,
            },
          }}
        >
          {targets.map((item) => (
            <MenuItem key={item.value} value={item.value} sx={{ fontSize: 12 }}>
              {item.label}
            </MenuItem>
          ))}
        </Select>

        <TextField
          id="outlined-basic"
          variant="outlined"
          fullWidth
          sx={{
            fontSize: '12px',
            bgcolor: '#111827',
            p: 0,
            mb: 1,
            borderRadius: '8px',
            '& .MuiInputBase-root': {
              borderRadius: '8px',
            },
            '& .MuiInputBase-input': {
              color: 'white',
              fontWeight: 'bold',
              fontSize: '12px',
            },
            '& .MuiInputBase-input::placeholder': {
              color: 'white',
              fontSize: '12px',
            },
          }}
          placeholder={t('Description')}
          value={description}
          onChange={(e) => onDescriptionChange(e.target.value)}
        />

        <TextField
          fullWidth
          size="small"
          value={intentCode}
          InputProps={{ readOnly: true }}
          sx={{
            bgcolor: COLORS.blueGrey[50],
            borderRadius: '8px',
            '& fieldset': { border: 'none' },
            '& input': { fontWeight: 'bold', color: '#111827' },
          }}
        />
      </Box>
    </Box>
  );
}

export default function Page() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [menuData, setMenuData] = useState<any[]>([]);
  const [selectedLv1, setSelectedLv1] = useState<string | null>(null);
  const [selectedModule, setSelectedModule] = useState<MenuItem | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [description, setDescription] = useState('');
  const [intentCode, setIntentCode] = useState('');
  const [intentRow, setIntentRow] = useState<IntentActionInfo | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [codes, setCodes] = useState<{
    actions: { value: string; label: string }[];
    targets: { value: string; label: string }[];
  }>({
    actions: [],
    targets: [],
  });

  useEffect(() => {
    const fetchCodes = async () => {
      try {
        const [res1, res2] = await Promise.all([
          getCommonOptions('ICD00043'),
          getCommonOptions('ICD00042'),
        ]);
        const targets = res2?.codes ?? [];
        setCodes({
          actions: res1?.codes ?? [],
          targets,
        });

        if (targets.length > 0) {
          setSelectedTarget(targets[0].value);
        }
      } catch (err) {
        console.error('Fetch codes error:', err);
      }
    };

    fetchCodes();
  }, []);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await DocumentService.getStreamMenuTree('BPMN');
        const data = Array.isArray(res) ? res : (res?.data ?? []);
        setMenuData(data);
        const firstLv1 = data.find((i: any) => Number(i.level) === 1);
        if (firstLv1) setSelectedLv1(firstLv1.code);
      } catch (err) {
        console.error('Fetch menu error:', err);
        setMenuData([]);
      }
    };

    fetchMenu();
  }, []);

  useEffect(() => {
    if (!selectedLv1 && menuData.length > 0) {
      const first = menuData.find((i) => i.level === 1);
      if (first) setSelectedLv1(first.code);
    }
  }, [menuData]);

  const lv1Menus = useMemo(
    () => (menuData ?? []).filter((i) => Number(i.level) === 1),
    [menuData],
  );

  const lv2Modules = useMemo(
    () =>
      (menuData ?? []).filter(
        (i) => Number(i.level) === 2 && i.parent_code === selectedLv1,
      ),
    [menuData, selectedLv1],
  );

  useEffect(() => {
    if (lv2Modules.length > 0 && !selectedModule) {
      setSelectedModule(lv2Modules[0]);
    }
  }, [lv2Modules]);

  useEffect(() => {
    if (codes.targets.length > 0 && !selectedTarget) {
      setSelectedTarget(codes.targets[0].value);
    }
  }, [codes.targets]);

  useEffect(() => {
    if (!selectedModule || !selectedTarget) return;

    const fetchIntent = async () => {
      try {
        const res = await intentService.getIntentActionInfo(
          selectedModule.code,
          selectedTarget,
        );
        const row = res?.datas?.[0];

        if (row) {
          setIntentRow(row);
          setSelectedAction(row.intt_act_cd);
          setDescription(row.intt_ti_cntn || '');
        } else {
          setIntentRow(null);
          setSelectedAction(codes.actions?.[0]?.value || '');
          setDescription('');
          setIntentCode('');
        }
      } catch (err) {
        console.error('Fetch intent error:', err);
      }
    };

    fetchIntent();
  }, [selectedModule, selectedTarget, codes.actions]);

  useEffect(() => {
    if (!selectedModule || !selectedTarget || !selectedAction) return;
    const menu = menuData.find((i) => i.code === selectedLv1);
    const code = [
      'INT',
      menu?.stream,
      selectedModule.module,
      selectedTarget,
      selectedAction,
    ]
      .filter(Boolean)
      .join('_');

    setIntentCode(code);
  }, [selectedModule, selectedTarget, selectedAction]);

  const handleSave = async () => {
    if (!selectedModule) return;
    if (intentRow) {
      const isSameAction = intentRow.intt_act_cd === selectedAction;
      const isSameDesc = (intentRow.intt_ti_cntn || '') === (description || '');

      if (isSameAction && isSameDesc) {
        return;
      }
    }

    try {
      setLoading(true);
      const payload = {
        intt_id: intentRow?.intt_id || '',
        intt_mapp_id: intentRow?.intt_mapp_id || '',
        hiera_id: selectedModule.code,
        intt_nm: intentCode,
        intt_trgt_cd: selectedTarget,
        intt_act_cd: selectedAction,
        intt_ti_cntn: description,
        intt_txt_val: description,
        intt_des: '',
        agt_tp_cd: 'API',
      };
      await intentService.upsertIntentAction(payload);
      setIntentRow({
        intt_id: payload.intt_id || intentRow?.intt_id || '',
        intt_mapp_id: payload.intt_mapp_id || intentRow?.intt_mapp_id || '',
        hiera_id: payload.hiera_id,
        intt_nm: payload.intt_nm,
        intt_trgt_cd: payload.intt_trgt_cd,
        intt_act_cd: payload.intt_act_cd,
        intt_ti_cntn: payload.intt_ti_cntn,
      });
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setLoading(false);
      setToast(t('Save Intent Builder succesfully!'));
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        height: '100%',
        flexDirection: { xs: 'column', md: 'row' },
      }}
    >
      <AppLoadingOverlay loading={loading} variant="container" />
      <Snackbar
        open={!!toast}
        autoHideDuration={2000}
        onClose={() => setToast(null)}
        message={toast ?? ''}
      />
      <SectionArea
        sx={{ flexDirection: { xs: 'column', md: 'row', height: '100%' } }}
      >
        <Sidebar
          menus={lv1Menus}
          selected={selectedLv1}
          onSelect={setSelectedLv1}
        />

        <Box
          sx={{
            display: 'flex',
            flex: 1,
            flexDirection: { xs: 'column', lg: 'row' },
            gap: { xs: 4, md: 2 },
          }}
        >
          <ModuleSelect
            modules={lv2Modules}
            selectedModule={selectedModule}
            onSelect={setSelectedModule}
          />

          <ActionLogic
            actions={codes.actions}
            targets={codes.targets}
            selectedTarget={selectedTarget}
            onTargetChange={setSelectedTarget}
            selectedAction={selectedAction}
            onActionChange={setSelectedAction}
            description={description}
            onDescriptionChange={setDescription}
            intentCode={intentCode}
          />
        </Box>
      </SectionArea>
      <FooterArea>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{
            px: '12px',
            py: '4px',
            fontWeight: 500,
            fontSize: '13px',
          }}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
