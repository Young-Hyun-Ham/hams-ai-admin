import { useTranslation } from 'react-i18next';
import {
  alpha,
  Box,
  Chip,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { Code, Dns, Settings } from '@mui/icons-material';

import { useRouterState } from '@/context/RouterContext';

const NodeInfoPanel = ({ nodeId }: { nodeId: string | null }) => {
  const {
    nodes,
    nodeConfigs,
    updateContinueOnError,
    updateValidationStep,
    updateNodeConfig,
    routerName,
    setRouterName,
    routerDescription,
    setRouterDescription,
    apis,
  } = useRouterState();

  const { t } = useTranslation();
  const node = nodeId ? nodes.find((n) => n.id === nodeId) : null;

  if (!node)
    return (
      <Box sx={{ p: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: 'grey.700',
              color: 'white',
              display: 'flex',
            }}
          >
            <Settings sx={{ fontSize: 18 }} />
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
              {t('Router Configuration')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('Global Settings')}
            </Typography>
          </Box>
        </Box>

        <Stack spacing={2.5}>
          <TextField
            label={t('Router name')}
            variant="outlined"
            size="small"
            fullWidth
            value={routerName}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            onChange={(e) => setRouterName(e.target.value)}
            placeholder={t('e.g. searchReportRouter')}
            sx={{
              '& .MuiInputLabel-root': { fontSize: '0.75rem' },
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
            }}
          />
          <TextField
            label={t('Router Description')}
            variant="outlined"
            size="small"
            fullWidth
            multiline
            rows={4}
            value={routerDescription}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
            onChange={(e) => setRouterDescription(e.target.value)}
            placeholder={t('Detailed logic and purpose...')}
            sx={{
              '& .MuiInputLabel-root': { fontSize: '0.75rem' },
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
            }}
          />
        </Stack>

        <Box
          sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Typography variant="caption" color="text.disabled">
            {t(
              'Select a node on the canvas to configure step-specific properties.',
            )}
          </Typography>
        </Box>
      </Box>
    );

  const apiDto = node.data?.id ? apis.find((a) => a.id === node.data.id) : null;
  const config = nodeConfigs[node.id] || { mappings: [] };

  return (
    <Box sx={{ p: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
        <Box
          sx={{
            p: 1,
            borderRadius: 2,
            bgcolor:
              node.type === 'API'
                ? 'primary.main'
                : node.type === 'LOGIC'
                  ? 'secondary.main'
                  : 'grey.200',
            color: 'white',
            display: 'flex',
          }}
        >
          {node.type === 'API' ? (
            <Dns sx={{ fontSize: 18 }} />
          ) : node.type === 'LOGIC' ? (
            <Code sx={{ fontSize: 18 }} />
          ) : (
            <Settings sx={{ fontSize: 18 }} />
          )}
        </Box>
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
            {node.data.label}
          </Typography>
        </Box>
      </Box>
      {node.type === 'API' && (
        <Box sx={{ mb: 1 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: 'text.secondary',
              textTransform: 'uppercase',
              fontSize: '0.6rem',
              display: 'block',
              mb: 1,
            }}
          >
            {t('Router Configuration')}
          </Typography>
          <Stack spacing={2}>
            <TextField
              label={t('Step Name')}
              variant="outlined"
              size="small"
              fullWidth
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              value={config.step_name || apiDto?.intentName}
              onChange={(e) =>
                updateNodeConfig(node.id, { step_name: e.target.value })
              }
              placeholder={t('e.g. Order Processing Router')}
              sx={{
                '& .MuiInputLabel-root': {
                  fontSize: '0.75rem',
                },
                '& .MuiOutlinedInput-root': { borderRadius: 2 },
              }}
            />
            <TextField
              label={t('Step Description')}
              variant="outlined"
              size="small"
              fullWidth
              multiline
              rows={3}
              slotProps={{
                inputLabel: {
                  shrink: true,
                },
              }}
              value={config.step_description || ''}
              onChange={(e) =>
                updateNodeConfig(node.id, { step_description: e.target.value })
              }
              placeholder={t('Detailed logic and purpose...')}
              sx={{
                '& .MuiInputLabel-root': {
                  fontSize: '0.75rem',
                },
                '& .MuiOutlinedInput-root': { borderRadius: 2 },
              }}
            />
          </Stack>
        </Box>
      )}
      <Divider sx={{ mb: 1 }} />

      <Stack spacing={1}>
        <Box>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 800,
              color: 'text.secondary',
              textTransform: 'uppercase',
              fontSize: '0.6rem',
            }}
          >
            {t('Properties')}
          </Typography>
          <Box sx={{ mt: 1 }}>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'text.primary' }}
            >
              {t('Type')}
            </Typography>
            <Chip
              label={node.type}
              size="small"
              sx={{ mt: 0.5, fontWeight: 700 }}
            />
          </Box>
          {node.type === 'API' && (
            <Box
              sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={nodeConfigs[node.id]?.continue_on_error === true}
                    onChange={(e) =>
                      updateContinueOnError(node.id, e.target.checked)
                    }
                  />
                }
                label={
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 600, color: 'text.primary' }}
                    >
                      {t('Continue on Error')}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {t('Proceed to next step if this API fails')}
                    </Typography>
                  </Box>
                }
                sx={{ ml: 0, alignItems: 'flex-start' }}
              />
              {apiDto?.validationScenarios &&
                apiDto.validationScenarios.length > 0 && (
                  <FormControlLabel
                    control={
                      <Switch
                        size="small"
                        checked={
                          nodeConfigs[node.id]?.is_validation_step === true
                        }
                        onChange={(e) =>
                          updateValidationStep(node.id, e.target.checked)
                        }
                      />
                    }
                    label={
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 600, color: 'text.primary' }}
                        >
                          {t('Validation Step')}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {t(
                            'Set as the single validation step for this router',
                          )}
                        </Typography>
                      </Box>
                    }
                    sx={{ ml: 0, alignItems: 'flex-start' }}
                  />
                )}
            </Box>
          )}
          {node.data.endpoint && (
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                {t('Endpoint')}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  fontFamily: 'monospace',
                  display: 'block',
                  mt: 0.5,
                  p: 1,
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                {node.data.endpoint}
              </Typography>
            </Box>
          )}
          {apiDto?.requestDtoName && (
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                {t('Request DTO')}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'primary.main',
                  fontWeight: 600,
                  display: 'block',
                  mt: 0.5,
                }}
              >
                {apiDto.requestDtoName}
              </Typography>
            </Box>
          )}
          {apiDto?.responseDtoName && (
            <Box sx={{ mt: 1 }}>
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, color: 'text.primary' }}
              >
                {t('Response DTO')}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'success.main',
                  fontWeight: 600,
                  display: 'block',
                  mt: 0.5,
                }}
              >
                {apiDto.responseDtoName}
              </Typography>
            </Box>
          )}
        </Box>
      </Stack>

      <Box
        sx={{
          mt: 2,
          p: 1,
          bgcolor: alpha('#2563eb', 0.04),
          borderRadius: 2,
          border: '1px dashed',
          borderColor: alpha('#2563eb', 0.2),
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: 'primary.main',
            display: 'block',
            mb: 1,
          }}
        >
          {t('Advanced Settings')}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t(
            'Double-click this node on the canvas to configure field mappings and complex logic.',
          )}
        </Typography>
      </Box>
    </Box>
  );
};

export default NodeInfoPanel;
