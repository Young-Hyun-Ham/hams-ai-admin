import { useState } from 'react';
import { Paper, Box, Typography, Button, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface Rule {
  id: number;
  master_id: number;
  rule_type: 'BACKBONE_INCLUDE' | 'SEMANTIC_RELATION';
  source: string;
  target: string;
  relation: string; // e.g. "[:INCLUDE]", "[:NEXT]"
  shape: 'SOLID' | 'DASHED' | 'CURVE' | 'CORNER';
  color: string; // hex color e.g. "#94A3B8"
  sourceMarker: string;
  targetMarker: string;
  prompt: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface Marker {
  id: string;
  name: string;
}

interface InspectorPanelProps {
  selectedRule: Rule | null;
  markerRegistry: Marker[];
  onRulePropertyChange: (field: keyof Rule, value: any) => void;
  onAddMarkerRegistry: (id: string, name: string) => void;
  showAdminControls?: boolean;
}

export default function InspectorPanel({
  selectedRule,
  markerRegistry,
  onRulePropertyChange,
  onAddMarkerRegistry,
  showAdminControls = false,
}: InspectorPanelProps) {
  const { t } = useTranslation();
  // Custom marker registry inputs
  const [newMarkerId, setNewMarkerId] = useState('');
  const [newMarkerName, setNewMarkerName] = useState('');

  const handleMarkerClick = (type: 'source' | 'target', markerId: string) => {
    if (!selectedRule) return;
    const field = type === 'source' ? 'sourceMarker' : 'targetMarker';
    onRulePropertyChange(field, markerId);
  };

  const handleRegisterMarker = () => {
    const id = newMarkerId.trim().toUpperCase();
    const name = newMarkerName.trim();

    if (!id || !name) {
      alert('ID와 마커 표시명을 모두 입력해 주세요.');
      return;
    }

    if (markerRegistry.some((m) => m.id === id)) {
      alert('이미 등록되어 있는 마커 규격 ID입니다.');
      return;
    }

    onAddMarkerRegistry(id, name);
    setNewMarkerId('');
    setNewMarkerName('');
  };

  if (!selectedRule) {
    return (
      <Paper
        variant="outlined"
        sx={{
          p: 3,
          borderRadius: 3,
          borderColor: '#e2e8f0',
          backgroundColor: '#ffffff',
          boxShadow:
            '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100%',
          minHeight: 350,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: '#94a3b8', fontSize: '0.75rem' }}
        >
          선택된 관계선 없음
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 3,
        borderColor: '#e2e8f0',
        backgroundColor: '#ffffff',
        boxShadow:
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 350,
        height: '100%',
      }}
    >
      <Box>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            color: '#1e293b',
            borderBottom: '1px solid #f1f5f9',
            pb: 1,
            mb: 2,
          }}
        >
          <Box component="span" sx={{ color: '#2563eb', fontWeight: 700 }}>
            {selectedRule.relation}
          </Box>{' '}
          {t('Detailed Settings')}
        </Typography>

        {/* Source Marker selector */}
        <Box sx={{ mb: 2 }}>
          <Typography
            component="span"
            sx={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#475569',
              mb: 1,
            }}
          >
            {t('Source Marker')} ({t('Start point marker type')})
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 0.5,
            }}
          >
            {markerRegistry.map((marker) => {
              const isActive = selectedRule.sourceMarker === marker.id;
              return (
                <Button
                  key={`source-${marker.id}`}
                  onClick={() => handleMarkerClick('source', marker.id)}
                  size="small"
                  sx={{
                    py: 0.5,
                    fontSize: '11px',
                    fontWeight: isActive ? 700 : 600,
                    textTransform: 'none',
                    border: '1px solid',
                    borderColor: isActive ? '#2563eb' : '#cbd5e1',
                    backgroundColor: isActive ? '#eff6ff' : '#ffffff',
                    color: isActive ? '#2563eb' : '#475569',
                    minWidth: 'auto',
                    '&:hover': {
                      borderColor: isActive ? '#2563eb' : '#94a3b8',
                      backgroundColor: isActive ? '#dbeafe' : '#f8fafc',
                    },
                    boxShadow: 'none',
                  }}
                >
                  {t(marker.name)}
                </Button>
              );
            })}
          </Box>
        </Box>

        {/* Target Marker selector */}
        <Box sx={{ mb: 2 }}>
          <Typography
            component="span"
            sx={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#475569',
              mb: 1,
            }}
          >
            {t('Target Marker')} ({t('Destination Marker Type')})
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 0.5,
            }}
          >
            {markerRegistry.map((marker) => {
              const isActive = selectedRule.targetMarker === marker.id;
              return (
                <Button
                  key={`target-${marker.id}`}
                  onClick={() => handleMarkerClick('target', marker.id)}
                  size="small"
                  sx={{
                    py: 0.5,
                    fontSize: '11px',
                    fontWeight: isActive ? 700 : 600,
                    textTransform: 'none',
                    border: '1px solid',
                    borderColor: isActive ? '#2563eb' : '#cbd5e1',
                    backgroundColor: isActive ? '#eff6ff' : '#ffffff',
                    color: isActive ? '#2563eb' : '#475569',
                    minWidth: 'auto',
                    '&:hover': {
                      borderColor: isActive ? '#2563eb' : '#94a3b8',
                      backgroundColor: isActive ? '#dbeafe' : '#f8fafc',
                    },
                    boxShadow: 'none',
                  }}
                >
                  {t(marker.name)}
                </Button>
              );
            })}
          </Box>
        </Box>

        {/* prompt display label text area */}
        <Box sx={{ mb: 2 }}>
          <Typography
            component="label"
            sx={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#475569',
              mb: 0.75,
            }}
          >
            {t('Detailed rule-only prompt')} ({t('display_label')})
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={2}
            value={t(selectedRule.prompt)}
            onChange={(e) => onRulePropertyChange('prompt', e.target.value)}
            placeholder="display_label 입력"
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: '#f8fafc',
                fontSize: '0.75rem',
                fontWeight: 500,
                borderRadius: 1.5,
                '& fieldset': {
                  borderColor: '#cbd5e1',
                },
                '&:hover fieldset': {
                  borderColor: '#94a3b8',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#2563eb',
                  borderWidth: '1px',
                },
                '&.Mui-focused': {
                  backgroundColor: '#ffffff',
                },
              },
            }}
          />
        </Box>

        {/* Marker Registry expansion */}
        <Box
          sx={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: 2,
            p: 2,
            mt: 2,
            display: showAdminControls ? 'block' : 'none',
          }}
        >
          <Typography
            sx={{
              display: 'block',
              fontSize: '11px',
              fontWeight: 700,
              color: '#334155',
              mb: 1.5,
            }}
          >
            ⚙️ 새 마커 규격 등록 (확장 레지스트리)
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              value={newMarkerId}
              onChange={(e) => setNewMarkerId(e.target.value)}
              placeholder="마커 ID"
              size="small"
              variant="outlined"
              inputProps={{
                style: {
                  textTransform: 'uppercase',
                  fontFamily: 'monospace',
                  fontSize: '10px',
                  padding: '6px 8px',
                },
              }}
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#ffffff',
                  borderRadius: 1.5,
                  '& fieldset': { borderColor: '#cbd5e1' },
                },
              }}
            />
            <TextField
              value={newMarkerName}
              onChange={(e) => setNewMarkerName(e.target.value)}
              placeholder="마커 표시명"
              size="small"
              variant="outlined"
              inputProps={{
                style: {
                  fontSize: '10px',
                  padding: '6px 8px',
                },
              }}
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#ffffff',
                  borderRadius: 1.5,
                  '& fieldset': { borderColor: '#cbd5e1' },
                },
              }}
            />
            <Button
              onClick={handleRegisterMarker}
              variant="contained"
              size="small"
              sx={{
                backgroundColor: '#1e293b',
                fontWeight: 700,
                fontSize: '10px',
                borderRadius: 1.5,
                boxShadow: 'none',
                minWidth: 'auto',
                px: 1.5,
                '&:hover': {
                  backgroundColor: '#0f172a',
                  boxShadow: 'none',
                },
              }}
            >
              {t('does not exist')}
            </Button>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}
