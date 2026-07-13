import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
  useRef,
} from 'react';
import { Box, Tabs, Tab, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { NodeMappingTab } from './NodeMappingTab';
import { ProgressMessageTab } from './ProgressMessageTab';
import {
  AgentContentProps,
  NodeMappingRow,
  StepCodeRow,
} from '@/lib/types/chatPrgrSts';
import {
  fetchNodeMappingList,
  fetchStepCodeList,
  manageStepConfiguration,
  syncNodesOfAgent,
} from '@/lib/api/services/chatProgressStatusService';
import useAlert from '@/lib/hooks/useAlert';
import { useChatProgStsStore } from '@/lib/store/chatProgressStatus';

export interface AgentContentRef {
  handleSaveData: () => Promise<boolean>;
}

export const AgentContent = forwardRef<AgentContentRef, AgentContentProps>(
  ({ selectedAgt }, ref) => {
    const { t } = useTranslation();
    const { showSnackbar, showConfirm, showAlert } = useAlert();
    const setLoading = useChatProgStsStore((s) => s.setLoading);

    const [tabValue, setTabValue] = useState(0);
    const [nodeData, setNodeData] = useState<NodeMappingRow[]>([]);
    const [stepCodes, setStepCodes] = useState<StepCodeRow[]>([]);

    // Track initialization to prevent double-fetching in Strict Mode
    const isInitialMount = useRef(true);

    /**
     * Data Fetching
     */
    const fetchAgentSettings = useCallback(async () => {
      if (!selectedAgt?.flowise_agt_id) return;

      try {
        const [nodesRes, stepsRes] = await Promise.all([
          fetchNodeMappingList(selectedAgt.flowise_agt_id),
          fetchStepCodeList(selectedAgt.flowise_agt_id),
        ]);

        setNodeData(nodesRes.items || []);
        setStepCodes(stepsRes.items || []);
      } catch (error) {
        showSnackbar('error', t('Error fetch data settings'));
      }
    }, [selectedAgt?.flowise_agt_id, showSnackbar, t]);

    /**
     * Save Implementation
     */
    useImperativeHandle(
      ref,
      () => ({
        handleSaveData: async (): Promise<boolean> => {
          if (!selectedAgt?.flowise_agt_id) return false;

          const payload = {
            step_mapping: {
              created: stepCodes.filter((s) => s._isNew),
              updated: stepCodes.filter((s) => s._isEdit && !s._isNew),
              deleted: [] as StepCodeRow[],
            },
            node_mapping: {
              updated: nodeData.filter((n) => n._isEdit && !n._isNew),
            },
          };

          const hasChanges =
            payload.step_mapping.created.length > 0 ||
            payload.step_mapping.updated.length > 0 ||
            payload.node_mapping.updated.length > 0;

          if (!hasChanges) {
            showSnackbar('info', t('Nothing to save'));
            return false;
          }

          try {
            await manageStepConfiguration(payload);
            await fetchAgentSettings();
            return true;
          } catch (error) {
            return false;
          }
        },
      }),
      [selectedAgt?.flowise_agt_id, stepCodes, nodeData, fetchAgentSettings, t],
    );

    /**
     * Action Handlers
     */
    const handleDeleteRow = useCallback(
      async (row: StepCodeRow) => {
        const updateLocalState = () => {
          setStepCodes((prev) =>
            prev.filter((r) => r.chat_prog_step_id !== row.chat_prog_step_id),
          );
          setNodeData((prev) =>
            prev.map((n) =>
              n.chat_prog_step_id === row.chat_prog_step_id
                ? { ...n, chat_prog_step_id: '' }
                : n,
            ),
          );
        };

        if (row._isNew) {
          updateLocalState();
          return;
        }

        const confirmed = await showConfirm(
          t('Delete the Step Code'),
          t('Are you sure you want to delete this step code?'),
        );
        if (!confirmed) return;

        setLoading(true);
        try {
          await manageStepConfiguration({
            node_mapping: { updated: [] },
            step_mapping: { created: [], updated: [], deleted: [row] },
          });
          updateLocalState();
          showSnackbar('success', t('Step Code deleted successfully'));
        } catch (error) {
          showSnackbar('error', t('Delete failed.'));
        } finally {
          setLoading(false);
        }
      },
      [showConfirm, showSnackbar, setLoading, t],
    );

    const syncNodesAgent = useCallback(async () => {
      if (!selectedAgt?.flowise_agt_id) return;
      setLoading(true);
      try {
        await syncNodesOfAgent(selectedAgt.flowise_agt_id);
        await fetchAgentSettings();
      } catch (err) {
        showSnackbar('error', t('Error when sync the agent'));
      } finally {
        setLoading(false);
      }
    }, [
      selectedAgt?.flowise_agt_id,
      fetchAgentSettings,
      setLoading,
      showAlert,
      t,
    ]);

    /**
     * Effects
     */
    useEffect(() => {
      let isSubscribed = true;

      const init = async () => {
        setLoading(true);
        await fetchAgentSettings();
        if (isSubscribed) setLoading(false);
      };

      init();
      return () => {
        isSubscribed = false;
      };
    }, [selectedAgt?.flowise_agt_id, fetchAgentSettings, setLoading]);

    return (
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {/* Header Area */}
        <Box
          sx={{
            p: 2,
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {t('Agent')}:{' '}
            <Box
              component="span"
              sx={{ color: 'error.main', fontWeight: 'bold' }}
            >
              {selectedAgt?.flowise_agt_nm || t('Not Selected')}
            </Box>
          </Typography>
        </Box>

        {/* Tabs Area */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
            px: 2,
          }}
        >
          <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}>
            <Tab label={t('Node mapping')} sx={{ textTransform: 'none' }} />
            <Tab
              label={t('Progress message settings')}
              sx={{ textTransform: 'none' }}
            />
          </Tabs>
        </Box>

        {/* Content Area */}
        <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
          {tabValue === 0 && (
            <NodeMappingTab
              rowData={nodeData}
              stepCodeOptions={stepCodes}
              onRowsChange={setNodeData}
              syncNodesOfAgent={syncNodesAgent}
            />
          )}
          {tabValue === 1 && (
            <ProgressMessageTab
              stepCodeOptions={stepCodes}
              onRowsChange={setStepCodes}
              onRowDelete={handleDeleteRow}
              selectedAgt={selectedAgt}
            />
          )}
        </Box>
      </Box>
    );
  },
);

AgentContent.displayName = 'AgentContent';
