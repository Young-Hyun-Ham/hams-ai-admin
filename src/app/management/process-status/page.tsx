'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Typography, CircularProgress, Button } from '@mui/material';

import ResponseSidebar from './components/AgentSidebar';
import { COLORS } from '@/lib/constants/color';
import { AgentContent, AgentContentRef } from './components/AgentContent';
import {
  fetchAgentList,
  syncAgentList,
} from '@/lib/api/services/chatProgressStatusService';
import { AgentResponse, AgentItem } from '@/lib/types/chatPrgrSts';
import FooterArea from '@/components/common/FooterArea';
import { useTranslation } from 'react-i18next';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';
import { useChatProgStsStore } from '@/lib/store/chatProgressStatus';

export default function ResponsePage() {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();

  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [activeAgt, setActiveAgt] = useState<AgentItem | null>();

  const isLoading = useChatProgStsStore((s) => s.isLoading);
  const setLoading = useChatProgStsStore((s) => s.setLoading);
  const [isSaving, setIsSaving] = useState(false);

  const agentContentRef = useRef<AgentContentRef>(null);

  const fetchAgents = useCallback(
    async (showLoading = false) => {
      try {
        if (showLoading) setLoading(true);
        const response = (await fetchAgentList()) as AgentResponse;
        const data = response.items ?? [];

        setAgents(data);
        setActiveAgt((prev) => {
          if (!prev) return null;
          const found = data.find(
            (a) => a.flowise_agt_id === prev.flowise_agt_id,
          );
          return found ?? null;
        });
      } catch (err) {
        await showSnackbar('error', 'Failed to loading agents.');
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [setLoading, showSnackbar],
  );

  const syncAgent = useCallback(async () => {
    try {
      setLoading(true);
      await syncAgentList();
      await fetchAgents(false);
    } catch (err) {
      console.error('Error when sync the agent:', err);
      await showSnackbar('error', 'Failed to sync the agents.');
    } finally {
      setLoading(false);
    }
  }, [fetchAgents, setLoading, showSnackbar]);

  useEffect(() => {
    fetchAgents(true);
  }, [fetchAgents]);

  const handleSave = async () => {
    if (!agentContentRef.current) return;

    try {
      setLoading(true);
      setIsSaving(true);
      const isSave = await agentContentRef.current.handleSaveData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
      setLoading(false);
    }
  };

  return (
    <Box
      display="flex"
      gap={1}
      border={1}
      borderColor={COLORS.blueGrey[100]}
      borderRadius={2}
      height="100%"
    >
      <AppLoadingOverlay loading={isLoading} />
      <ResponseSidebar
        agents={agents}
        activeId={activeAgt?.flowise_agt_id}
        onAgentSelect={setActiveAgt}
        syncAgentList={syncAgent}
      />

      {activeAgt ? (
        <AgentContent ref={agentContentRef} selectedAgt={activeAgt} />
      ) : (
        <Box
          display="flex"
          flex={1}
          justifyContent="center"
          alignItems="center"
        >
          <Typography color="textSecondary">
            {t('Please select an Agent')}
          </Typography>
        </Box>
      )}

      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            t('Save')
          )}
        </Button>
      </FooterArea>
    </Box>
  );
}
