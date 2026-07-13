'use client';

import React, { useState, type ReactNode } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Chip,
  Tab,
  Tabs,
  Box,
  TextField,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Divider,
  Avatar,
  Stack,
  InputAdornment,
} from '@mui/material';
import {
  TextFields as TypeIcon,
  Notes as AlignLeftIcon,
  Tag as HashIcon,
  Lock as LockIcon,
  CheckBox as CheckSquareIcon,
  ViewList as ListIcon,
  ArrowDropDown as ChevronDownIcon,
  RadioButtonChecked as CircleDotIcon,
  TouchApp as MousePointerClickIcon,
  Settings as SettingsIcon,
  Layers as LayersIcon,
  OpenInNew as ExternalLinkIcon,
  Link as Link2Icon,
  Add as PlusIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

// --- Type Definitions ---
interface SettingItem {
  key: string;
  value: string;
}

interface mappings {
  bizType: string;
  bizModule: string;
  bizKey: string;
  udcSettings?: SettingItem[];
  objSettings?: SettingItem[];
}

interface ElementProps {
  label: string;
  key: string;
  placeholder?: string;
  required?: boolean;
  description?: string;
  minLength?: string;
  maxLength?: string;
  regex?: string;
  min?: string;
  max?: string;
  decimals?: string;
  options?: string;
  inline?: boolean;
  dataSource?: string;
  dataPath?: string;
  chatflowNode?: string;
  mappings?: mappings;
}

interface FormElement {
  id: string;
  type: string;
  props: ElementProps;
}

interface ComponentType {
  type: string;
  label: string;
  icon: ReactNode;
}

// --- Component Library ---
const COMPONENT_TYPES: ComponentType[] = [
  { type: 'text', label: 'Text Field', icon: <TypeIcon fontSize="small" /> },
  {
    type: 'textarea',
    label: 'Text Area',
    icon: <AlignLeftIcon fontSize="small" />,
  },
  { type: 'number', label: 'Number', icon: <HashIcon fontSize="small" /> },
  {
    type: 'password',
    label: 'Password',
    icon: <LockIcon fontSize="small" />,
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    icon: <CheckSquareIcon fontSize="small" />,
  },
  {
    type: 'selectboxes',
    label: 'Select Boxes',
    icon: <ListIcon fontSize="small" />,
  },
  {
    type: 'select',
    label: 'Select',
    icon: <ChevronDownIcon fontSize="small" />,
  },
  { type: 'radio', label: 'Radio', icon: <CircleDotIcon fontSize="small" /> },
  {
    type: 'button',
    label: 'Button',
    icon: <MousePointerClickIcon fontSize="small" />,
  },
];

// --- Initial Canvas Elements ---
const INITIAL_ELEMENTS: FormElement[] = [
  {
    id: 'elem_1',
    type: 'text',
    props: {
      label: '이름 (Full Name)',
      placeholder: '',
      key: 'fullName',
      required: true,
      minLength: '',
      maxLength: '',
    },
  },
  {
    id: 'elem_2',
    type: 'text',
    props: {
      label: '이메일 주소 (Email Address)',
      placeholder: 'example@email.com',
      key: 'email',
      required: true,
      regex: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$',
    },
  },
  {
    id: 'elem_3',
    type: 'password',
    props: {
      label: '비밀번호',
      placeholder: '',
      key: 'password',
      required: true,
    },
  },
  {
    id: 'elem_4',
    type: 'radio',
    props: {
      label: '성별 (Gender)',
      key: 'gender',
      options: '남성,여성,선택안함',
      inline: true,
    },
  },
];

// ===== MAIN COMPONENT =====
export default function FormBuilder() {
  const { t } = useTranslation();
  const [elements, setElements] = useState<FormElement[]>(INITIAL_ELEMENTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);

  const selectedElement = elements.find((el) => el.id === selectedId);
  const mapping = selectedElement?.props.mappings || {
    bizType: '',
    bizModule: '',
    bizKey: '',
    udcSettings: [],
    objSettings: [],
  };

  const handlePropChange = <K extends keyof ElementProps>(
    key: K,
    value: ElementProps[K],
  ) => {
    setElements(
      elements.map((el) => {
        if (el.id === selectedId) {
          return { ...el, props: { ...el.props, [key]: value } };
        }
        return el;
      }),
    );
  };

  const addComponent = (typeObj: ComponentType) => {
    const newId = `elem_${Date.now()}`;
    setElements([
      ...elements,
      {
        id: newId,
        type: typeObj.type,
        props: {
          label: `New ${typeObj.label}`,
          key: `key_${Date.now()}`,
        },
      },
    ]);
    setSelectedId(newId);
  };

  const generateKey = (type: 'udcSettings' | 'objSettings', length: number) => {
    const prefix = type === 'udcSettings' ? 'udcopt' : 'obj';
    return `${prefix}${String(length + 1).padStart(2, '0')}`;
  };

  const handleAddSetting = (type: 'udcSettings' | 'objSettings') => {
    const mapping = selectedElement?.props.mappings || {
      bizType: '',
      bizModule: '',
      bizKey: '',
      udcSettings: [],
      objSettings: [],
    };

    const list = mapping[type] || [];

    const newItem = {
      key: generateKey(type, list.length),
      value: '',
    };

    handlePropChange('mappings', {
      ...mapping,
      [type]: [...list, newItem],
    });
  };

  const handleRemoveSetting = (
    type: 'udcSettings' | 'objSettings',
    index: number,
  ) => {
    const mapping = selectedElement?.props.mappings;
    if (!mapping) return;

    const list = [...(mapping[type] || [])];
    list.splice(index, 1);

    handlePropChange('mappings', {
      ...mapping,
      [type]: list,
    });
  };

  const handleSettingChange = (
    type: 'udcSettings' | 'objSettings',
    index: number,
    field: 'key' | 'value',
    value: string,
  ) => {
    const mapping = selectedElement?.props.mappings;
    if (!mapping) return;

    const list = [...(mapping[type] || [])];
    list[index] = { ...list[index], [field]: value };

    handlePropChange('mappings', {
      ...mapping,
      [type]: list,
    });
  };

  const buildJsonSchema = () => {
    return {
      display: 'form',
      settings: {
        pdf: {
          id: '1ec0f8ee-6685-5d98-a847-26f67b67d6f0',
          src: 'https://files.form.io/pdf/example.pdf',
        },
      },
      components: elements.map((el) => {
        const base: any = {
          label: el.props.label,
          key: el.props.key,
          type: mapType(el.type),
          input: true,
        };
        if (el.props.placeholder) base.placeholder = el.props.placeholder;
        if (el.props.required) base.validate = { required: true };
        if (el.props.description) base.description = el.props.description;
        if (el.props.options) {
          base.data = {
            values: el.props.options.split(',').map((opt) => ({
              label: opt.trim(),
              value: opt.trim(),
            })),
          };
        }
        return base;
      }),
    };
  };

  const mapType = (type: string) => {
    switch (type) {
      case 'text':
        return 'textfield';
      case 'textarea':
        return 'textarea';
      case 'number':
        return 'number';
      case 'password':
        return 'password';
      case 'radio':
        return 'radio';
      case 'select':
        return 'select';
      case 'checkbox':
        return 'checkbox';
      case 'button':
        return 'button';
      default:
        return type;
    }
  };
  const jsonSchema = buildJsonSchema();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        bgcolor: 'background.default',
      }}
    >
      {/* ===== 1. HEADER ===== */}
      <AppBar
        position="static"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: 1,
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ gap: 2, minHeight: '64px !important' }}>
          {/* Logo */}
          <LayersIcon sx={{ color: 'primary.main', fontSize: 28 }} />
          <Typography variant="h6" fontWeight={700} sx={{ mr: 0.5 }}>
            Form Builder
          </Typography>
          <Chip
            label="v2.1"
            size="small"
            color="success"
            variant="outlined"
            sx={{ fontWeight: 700 }}
          />

          {/* Navigation Tabs */}
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            sx={{
              ml: 4,
              flex: 1,
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.875rem',
              },
            }}
          >
            <Tab label="Build" />
            <Tab label="Publish" />
            <Tab label="Message" />
            <Tab label="Reporting" />
            <Tab label="Rules" />
          </Tabs>

          {/* Actions */}
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            sx={{ borderColor: 'divider' }}
          >
            Preview
          </Button>
          <Button variant="contained" size="small" disableElevation>
            Save Form
          </Button>
          <Avatar
            sx={{
              width: 32,
              height: 32,
              bgcolor: 'grey.300',
              ml: 1,
            }}
          />
        </Toolbar>
      </AppBar>

      {/* ===== 2. MAIN AREA ===== */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* ----- LEFT PANEL: Component Library ----- */}
        <Box
          sx={{
            width: 260,
            bgcolor: 'background.paper',
            borderRight: 1,
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <TextField
              fullWidth
              placeholder="Search field(s)"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'grey.50',
                },
              }}
            />
          </Box>
          <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700}>
                Basic
              </Typography>
              <ChevronDownIcon fontSize="small" />
            </Box>
            <List
              disablePadding
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              {COMPONENT_TYPES.map((comp) => (
                <ListItemButton
                  key={comp.type}
                  onClick={() => addComponent(comp)}
                  sx={{
                    border: 1,
                    borderColor: 'primary.light',
                    borderRadius: 1.5,
                    color: 'primary.main',
                    py: 0.75,
                    '&:hover': { bgcolor: 'primary.50' },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 32, color: 'inherit' }}>
                    {comp.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={comp.label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: 500,
                    }}
                  />
                </ListItemButton>
              ))}
            </List>
          </Box>
        </Box>

        {/* ----- CENTER: Canvas ----- */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 4,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              width: '100%',
              maxWidth: 720,
              p: 5,
              minHeight: '100%',
              height: 'fit-content',
              borderRadius: 3,
            }}
          >
            <Typography variant="h5" fontWeight={700} gutterBottom>
              회원가입 양식 설계
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              컴포넌트를 배치하여 가입 폼을 구성하세요.
            </Typography>

            <Stack spacing={2}>
              {elements.map((el) => (
                <Paper
                  key={el.id}
                  variant="outlined"
                  onClick={() => setSelectedId(el.id)}
                  sx={{
                    p: 2.5,
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    borderWidth: 2,
                    borderStyle: selectedId === el.id ? 'solid' : 'dashed',
                    borderColor:
                      selectedId === el.id ? 'primary.main' : 'divider',
                    bgcolor:
                      selectedId === el.id ? 'primary.50' : 'transparent',
                    '&:hover': {
                      borderColor:
                        selectedId === el.id ? 'primary.main' : 'primary.light',
                    },
                  }}
                >
                  {/* Type badge */}
                  <Chip
                    label={el.type.toUpperCase()}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: -12,
                      left: 12,
                      zIndex: 1,
                      height: 20,
                      fontSize: '0.625rem',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      bgcolor: 'primary.50',
                      color: 'primary.main',
                    }}
                  />

                  <Box sx={{ mt: 1 }}>
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      color="text.primary"
                      sx={{ mb: 1 }}
                    >
                      {el.props.label}
                      {el.props.required && (
                        <Typography
                          component="span"
                          color="error.main"
                          sx={{ ml: 0.5 }}
                        >
                          *
                        </Typography>
                      )}
                    </Typography>

                    {/* Render preview based on type */}
                    {el.type === 'textarea' ? (
                      <TextField
                        fullWidth
                        multiline
                        rows={3}
                        placeholder={el.props.placeholder}
                        disabled
                        size="small"
                      />
                    ) : el.type === 'radio' ? (
                      <RadioGroup row={!!el.props.inline}>
                        {(el.props.options || '옵션1,옵션2')
                          .split(',')
                          .map((opt, i) => (
                            <FormControlLabel
                              key={i}
                              value={opt}
                              control={<Radio size="small" disabled />}
                              label={
                                <Typography variant="body2">{opt}</Typography>
                              }
                            />
                          ))}
                      </RadioGroup>
                    ) : el.type === 'button' ? (
                      <Button variant="contained" size="small" disabled>
                        {el.props.label}
                      </Button>
                    ) : (
                      <TextField
                        fullWidth
                        type={el.type === 'password' ? 'password' : 'text'}
                        placeholder={el.props.placeholder}
                        disabled
                        size="small"
                      />
                    )}

                    {el.props.description && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          mt: 0.5,
                          display: 'block',
                        }}
                      >
                        {el.props.description}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              ))}

              {/* Drop zone */}
              <Paper
                variant="outlined"
                sx={{
                  p: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderStyle: 'dashed',
                  borderWidth: 2,
                  borderColor: 'divider',
                  color: 'text.disabled',
                  cursor: 'pointer',
                  mt: 2,
                  '&:hover': {
                    bgcolor: 'grey.50',
                    borderColor: 'grey.400',
                  },
                }}
              >
                <PlusIcon sx={{ mb: 1 }} />
                <Typography variant="body2" fontWeight={500}>
                  컴포넌트를 여기로 드래그하거나 클릭하여 추가
                </Typography>
              </Paper>

              <Box mt={4}>
                <Typography
                  variant="subtitle1"
                  fontWeight={600}
                  sx={{ mb: 1, color: 'text.secondary' }}
                >
                  {t('as JSON Schema')}
                </Typography>

                <Paper
                  variant="outlined"
                  sx={{
                    bgcolor: '#f6f8fa',
                    borderColor: 'grey.300',
                    borderRadius: 2,
                    p: 2,
                    overflow: 'auto',
                  }}
                >
                  <Box
                    component="pre"
                    sx={{
                      margin: 0,
                      fontSize: 12,
                      fontFamily: 'monospace',
                      whiteSpace: 'pre',
                      minWidth: '600px',
                    }}
                  >
                    {JSON.stringify(jsonSchema, null, 2)}
                  </Box>
                </Paper>
              </Box>
            </Stack>
          </Paper>
        </Box>

        {/* ----- RIGHT PANEL: Property Settings ----- */}
        <Box
          sx={{
            width: 320,
            bgcolor: 'background.paper',
            borderLeft: 1,
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            flexShrink: 0,
          }}
        >
          {/* Panel Header */}
          <Box
            sx={{
              height: 56,
              display: 'flex',
              alignItems: 'center',
              px: 2,
              borderBottom: 1,
              borderColor: 'divider',
              bgcolor: 'grey.50',
            }}
          >
            <SettingsIcon
              fontSize="small"
              sx={{ color: 'text.secondary', mr: 1 }}
            />
            <Typography variant="subtitle2" fontWeight={700}>
              속성 설정
            </Typography>
          </Box>

          {/* Panel Content */}
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {!selectedElement ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'text.disabled',
                  p: 4,
                  textAlign: 'center',
                }}
              >
                <MousePointerClickIcon
                  sx={{ fontSize: 48, mb: 2, opacity: 0.2 }}
                />
                <Typography variant="body2">
                  캔버스에서 요소를 선택하여
                  <br />
                  세부 속성을 수정하세요.
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  p: 2.5,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                }}
              >
                {/* [1] Common Properties */}
                <Box>
                  <SectionHeader
                    color="primary.main"
                    title="기본 속성 (Common)"
                  />
                  <Stack spacing={2}>
                    <TextField
                      label="Label *"
                      fullWidth
                      value={selectedElement.props.label || ''}
                      onChange={(e) =>
                        handlePropChange('label', e.target.value)
                      }
                    />
                    <TextField
                      label="Property Name (Key) *"
                      fullWidth
                      value={selectedElement.props.key || ''}
                      onChange={(e) => handlePropChange('key', e.target.value)}
                      placeholder="API에서 사용할 키"
                    />
                    <TextField
                      label="Placeholder"
                      fullWidth
                      value={selectedElement.props.placeholder || ''}
                      onChange={(e) =>
                        handlePropChange('placeholder', e.target.value)
                      }
                    />
                    <TextField
                      label="Description"
                      fullWidth
                      value={selectedElement.props.description || ''}
                      onChange={(e) =>
                        handlePropChange('description', e.target.value)
                      }
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={selectedElement.props.required || false}
                          onChange={(e) =>
                            handlePropChange('required', e.target.checked)
                          }
                          color="primary"
                          size="small"
                        />
                      }
                      label={
                        <Typography variant="body2">
                          필수 입력 항목 (Required)
                        </Typography>
                      }
                    />
                  </Stack>
                </Box>

                {/* [2] Type-specific Properties */}
                <Box>
                  <SectionHeader
                    color="secondary.main"
                    title={`고유 속성 (${selectedElement.type})`}
                  />
                  <Stack spacing={2}>
                    {/* Text/Textarea specific */}
                    {(selectedElement.type === 'text' ||
                      selectedElement.type === 'textarea') && (
                      <>
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 1,
                          }}
                        >
                          <TextField
                            label="Min Length"
                            type="number"
                            value={selectedElement.props.minLength || ''}
                            onChange={(e) =>
                              handlePropChange('minLength', e.target.value)
                            }
                          />
                          <TextField
                            label="Max Length"
                            type="number"
                            value={selectedElement.props.maxLength || ''}
                            onChange={(e) =>
                              handlePropChange('maxLength', e.target.value)
                            }
                          />
                        </Box>
                        <TextField
                          label="Validation Regex"
                          fullWidth
                          value={selectedElement.props.regex || ''}
                          onChange={(e) =>
                            handlePropChange('regex', e.target.value)
                          }
                          placeholder="정규표현식 입력"
                        />
                      </>
                    )}

                    {/* Number specific */}
                    {selectedElement.type === 'number' && (
                      <>
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 1,
                          }}
                        >
                          <TextField
                            label="Min Value"
                            type="number"
                            value={selectedElement.props.min || ''}
                            onChange={(e) =>
                              handlePropChange('min', e.target.value)
                            }
                          />
                          <TextField
                            label="Max Value"
                            type="number"
                            value={selectedElement.props.max || ''}
                            onChange={(e) =>
                              handlePropChange('max', e.target.value)
                            }
                          />
                        </Box>
                        <TextField
                          label="Decimal Places"
                          type="number"
                          fullWidth
                          value={selectedElement.props.decimals || ''}
                          onChange={(e) =>
                            handlePropChange('decimals', e.target.value)
                          }
                          placeholder="소수점 자리수"
                        />
                      </>
                    )}

                    {/* Radio/Select/Checkbox specific */}
                    {['radio', 'select', 'checkbox'].includes(
                      selectedElement.type,
                    ) && (
                      <>
                        <TextField
                          label="Options (쉼표로 구분)"
                          fullWidth
                          multiline
                          rows={3}
                          value={selectedElement.props.options || ''}
                          onChange={(e) =>
                            handlePropChange('options', e.target.value)
                          }
                          placeholder="옵션1,옵션2,옵션3"
                        />
                        {selectedElement.type === 'radio' && (
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={selectedElement.props.inline || false}
                                onChange={(e) =>
                                  handlePropChange('inline', e.target.checked)
                                }
                                color="primary"
                                size="small"
                              />
                            }
                            label={
                              <Typography variant="body2">
                                가로 배치 (Inline Layout)
                              </Typography>
                            }
                          />
                        )}
                      </>
                    )}
                  </Stack>
                </Box>

                {/* [3] Data & Integration */}
                <Box>
                  <SectionHeader color="warning.main" title="데이터 & 연동" />
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      bgcolor: 'grey.50',
                      borderColor: 'grey.200',
                    }}
                  >
                    <Stack spacing={2}>
                      <TextField
                        label="기간계 API Source URL"
                        fullWidth
                        value={selectedElement.props.dataSource || ''}
                        onChange={(e) =>
                          handlePropChange('dataSource', e.target.value)
                        }
                        placeholder="https://api..."
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position="end">
                                <ExternalLinkIcon
                                  fontSize="small"
                                  sx={{
                                    color: 'text.disabled',
                                  }}
                                />
                              </InputAdornment>
                            ),
                          },
                        }}
                      />
                      <TextField
                        label="Data Mapping Path"
                        fullWidth
                        value={selectedElement.props.dataPath || ''}
                        onChange={(e) =>
                          handlePropChange('dataPath', e.target.value)
                        }
                        placeholder="예: data.results"
                      />

                      <Divider />

                      <FormControl fullWidth size="small">
                        <InputLabel id="chatflow-label">
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Link2Icon fontSize="small" />
                            Chatflow Builder 연동 노드
                          </Box>
                        </InputLabel>
                        <Select
                          labelId="chatflow-label"
                          label="Chatflow Builder 연동 노드________"
                          value={selectedElement.props.chatflowNode || ''}
                          onChange={(e) =>
                            handlePropChange('chatflowNode', e.target.value)
                          }
                        >
                          <MenuItem value="">
                            <em>- 연결 없음 -</em>
                          </MenuItem>
                          <MenuItem value="node_1">
                            Node #1 (유효성 검증)
                          </MenuItem>
                          <MenuItem value="node_2">
                            Node #2 (조건부 분기)
                          </MenuItem>
                          <MenuItem value="node_3">
                            Node #3 (데이터 전송)
                          </MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  </Paper>
                </Box>

                <Box>
                  <Paper sx={{ p: 2, borderRadius: 2 }}>
                    <Stack spacing={2}>
                      <Typography
                        fontWeight={600}
                        sx={{
                          color: 'text.secondary',
                        }}
                      >
                        {t('AllegroNX Mapping')}
                      </Typography>
                      <FormControl fullWidth size="small">
                        <TextField
                          label={t('bizType')}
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
                          value={mapping.bizType}
                          onChange={(e) =>
                            handlePropChange('mappings', {
                              ...mapping,
                              bizType: e.target.value,
                            })
                          }
                        >
                          <MenuItem value="bizKeyValue" key="bizKeyValue">
                            bizKeyValue
                          </MenuItem>
                        </TextField>
                      </FormControl>
                      <FormControl fullWidth size="small">
                        <TextField
                          label={t('bizModule')}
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
                          value={mapping.bizModule}
                          onChange={(e) =>
                            handlePropChange('mappings', {
                              ...mapping,
                              bizModule: e.target.value,
                            })
                          }
                        >
                          <MenuItem value="BCM (Booking)" key="BCM">
                            BCM (Booking)
                          </MenuItem>
                        </TextField>
                      </FormControl>
                      <TextField
                        label={t('bizKey')}
                        value={mapping.bizKey}
                        onChange={(e) =>
                          handlePropChange('mappings', {
                            ...mapping,
                            bizKey: e.target.value,
                          })
                        }
                        fullWidth
                        size="small"
                      />
                    </Stack>
                  </Paper>
                </Box>
                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography fontWeight={600}>
                      {t('UDCOPT Settings')}
                    </Typography>
                    <Button
                      variant="text"
                      size="small"
                      startIcon={<PlusIcon />}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 500,
                        fontSize: 12,
                      }}
                      onClick={() => handleAddSetting('udcSettings')}
                    >
                      {t('Add')}
                    </Button>
                  </Stack>
                  <Stack spacing={1.2} mt={1.5}>
                    {(mapping.udcSettings || []).map((item, index) => (
                      <Stack
                        key={index}
                        direction="row"
                        spacing={1}
                        alignItems="center"
                      >
                        <TextField
                          value={item.key}
                          size="small"
                          sx={{ width: 110 }}
                          InputProps={{
                            readOnly: true,
                          }}
                        />
                        <TextField
                          value={item.value}
                          onChange={(e) =>
                            handleSettingChange(
                              'udcSettings',
                              index,
                              'value',
                              e.target.value,
                            )
                          }
                          placeholder="Value/Binding"
                          size="small"
                          fullWidth
                        />
                        <Button
                          variant="text"
                          size="small"
                          startIcon={<CloseIcon />}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 500,
                            fontSize: 12,
                            minWidth: 20,
                          }}
                          onClick={() =>
                            handleRemoveSetting('udcSettings', index)
                          }
                        ></Button>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography fontWeight={600}>
                      {t('OBJ Settings (Binding)')}
                    </Typography>
                    <Button
                      variant="text"
                      size="small"
                      startIcon={<PlusIcon />}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 500,
                        fontSize: 12,
                      }}
                      onClick={() => handleAddSetting('objSettings')}
                    >
                      {t('Add')}
                    </Button>
                  </Stack>
                  <Stack spacing={1.2} mt={1.5}>
                    {(mapping.objSettings || []).map((item, index) => (
                      <Stack
                        key={index}
                        direction="row"
                        spacing={1}
                        alignItems="center"
                      >
                        <TextField
                          value={item.key}
                          size="small"
                          sx={{ width: 110 }}
                          InputProps={{ readOnly: true }}
                        />
                        <TextField
                          value={item.value}
                          onChange={(e) =>
                            handleSettingChange(
                              'objSettings',
                              index,
                              'value',
                              e.target.value,
                            )
                          }
                          placeholder="Value/Binding"
                          size="small"
                          fullWidth
                        />
                        <Button
                          variant="text"
                          size="small"
                          startIcon={<CloseIcon />}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 500,
                            fontSize: 12,
                            minWidth: 20,
                          }}
                          onClick={() =>
                            handleRemoveSetting('objSettings', index)
                          }
                        ></Button>
                      </Stack>
                    ))}
                  </Stack>
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// ===== Helper Components =====
function SectionHeader({ color, title }: { color: string; title: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mb: 2,
        pb: 1,
        borderBottom: 1,
        borderColor: 'grey.100',
      }}
    >
      <Box sx={{ width: 6, height: 16, bgcolor: color, borderRadius: 4 }} />
      <Typography variant="subtitle2" fontWeight={700}>
        {title}
      </Typography>
    </Box>
  );
}
