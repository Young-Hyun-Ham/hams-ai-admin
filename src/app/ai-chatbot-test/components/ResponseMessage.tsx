'use client';

import { Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import { format } from 'date-fns';
import { AccessTime, ChevronRight } from '@mui/icons-material';
import React, { memo, useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AgentChip } from './Chips';
import NotOkayPanel from './NotOkayPanel';

import {
  AgentAnswerSource,
  ChatAnswer,
  ResponseSource,
} from '@/lib/types/chat_v2';
import { COLORS } from '@/lib/theme';
import RetrievalIcon from '@/assets/icon-agent-retrieval.svg';
import PimIcon from '@/assets/icon-agent-pim.svg';
import ApiIcon from '@/assets/icon-agent-api.svg';
import ChatIcon from '@/assets/icon-agent-chat.svg';
import AIProfileIcon from '@/assets/icon-ai-profile.svg';
import { useStreamStore, useChatUIStore, useThreadStore } from '../store';
import { renderHighlightedText } from '@/lib/utils/highlight';
import { chatService } from '@/lib/api/services/chatRetrievalService';

function formatDuration(duration: number) {
  const seconds = Math.floor(duration / 1000);
  const milliseconds = duration % 1000;
  return `${seconds}.${milliseconds.toString().padStart(3, '0')}s`;
}

export default memo(function ResponseMessage({
  message,
  question,
}: {
  message: ChatAnswer;
  question: string;
}) {
  const { t } = useTranslation();
  const setIsLoading = useStreamStore((s) => s.setIsLoading);
  const isSelected = useChatUIStore(
    (s) => s.selectedAnswer?.chatId === message.chatId,
  );
  const setSelectedAnswer = useChatUIStore((s) => s.setSelectedAnswer);
  const closeDataTrackingViewer = useChatUIStore(
    (s) => s.closeDataTrackingViewer,
  );
  const toggleSelectedSourceType = useChatUIStore(
    (s) => s.toggleSelectedSourceType,
  );
  const setSelectedChunkIDs = useChatUIStore((s) => s.setSelectedChunkIDs);
  const selectOnlyChunkID = useChatUIStore((s) => s.selectOnlyChunkID);
  const query = useChatUIStore((s) => s.searchQuery);
  const matches = useChatUIStore((s) => s.searchMatches);
  const currentIndex = useChatUIStore((s) => s.searchCurrentMatchIndex);
  const selectOnlySourceType = useChatUIStore((s) => s.selectOnlySourceType);

  const openDataTrackingViewer = useChatUIStore(
    (s) => s.openDataTrackingViewer,
  );

  const currentThreadId = useThreadStore((s) => s.currentThreadId);

  const active = matches[currentIndex];
  const chatId = message.chatId;

  const agentSources = useMemo(
    () => message.agentSources ?? [],
    [message.agentSources],
  );

  const activeOccurrenceGlobal = useMemo(() => {
    if (!active || active.chatId !== chatId || active.section !== 'body')
      return undefined;
    return active.occurrence;
  }, [active, chatId]);

  const AgentChips = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of agentSources) {
      const existing = map.get(s.sourceType);
      map.set(s.sourceType, (existing ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([type, count]) => ({ type, count }));
  }, [agentSources]);

  const handleSelectChunkSource = useCallback(
    (chunkId: ResponseSource['unitId'], source: AgentAnswerSource) => {
      setSelectedAnswer(message);
      selectOnlyChunkID(chunkId);
      selectOnlySourceType(source.sourceType);
      closeDataTrackingViewer();
    },
    [
      setSelectedAnswer,
      selectOnlyChunkID,
      message,
      selectOnlySourceType,
      closeDataTrackingViewer,
    ],
  );

  const handleSelectAgentAnswerSource = useCallback(
    (answerSource: AgentAnswerSource) => {
      setSelectedAnswer(message);
      selectOnlySourceType(answerSource.sourceType);
      const chunkIds = Array.from(answerSource.responses.map((s) => s.unitId));
      setSelectedChunkIDs(chunkIds);
      closeDataTrackingViewer();
    },
    [
      setSelectedAnswer,
      message,
      setSelectedChunkIDs,
      selectOnlySourceType,
      closeDataTrackingViewer,
    ],
  );

  const handleSelectSourceType = useCallback(
    async (type: AgentAnswerSource['sourceType']) => {
      // 소스 클릭 시에도 답변과 소스 타입 선택이 함께 반영되도록 처리
      try {
        // if (type === 'retrieval') {
        const currentDataTracking = useChatUIStore.getState().trackingData;
        if (currentDataTracking?.sessionId === message.sessId) return;
        setIsLoading(true);
        const res = await chatService.getDataTracking(message.sessId);
        openDataTrackingViewer(res);
        setSelectedAnswer(message);
        // } else {
        //   setSelectedAnswer(message);
        //   toggleSelectedSourceType(type);
        // }
      } catch {
        console.error('Error Ocurred');
      } finally {
        setIsLoading(false);
      }
    },
    [
      message,
      setIsLoading,
      openDataTrackingViewer,
      setSelectedAnswer,
      toggleSelectedSourceType,
    ],
  );
  return (
    <Box
      aria-label="response-message"
      width={'fit-content'}
      alignSelf={'flex-start'}
      display={'flex'}
      alignItems={'flex-end'}
      gap={1.5}
    >
      <AIProfileIcon
        style={{
          alignSelf: 'flex-start',
          marginTop: 8,
          flexShrink: 0,
          minWidth: 32,
          minHeight: 32,
        }}
      />
      <Paper
        aria-label="response-message-content"
        sx={{
          fontSize: 14,
          px: 2,
          py: 1.5,
          lineHeight: 1.4,
          borderRadius: 1.5,
          border: isSelected ? '2px solid' : 'none',
          borderColor: COLORS.primary.main,
        }}
        elevation={2}
      >
        <Box
          display={'flex'}
          flexDirection={'column'}
          gap={1}
          p={2}
          border={1}
          borderColor={COLORS.blueGrey[50]}
          borderRadius={1}
        >
          <Box display={'flex'} alignItems={'center'} gap={0.5}>
            <Typography fontSize={12} color={COLORS.blueGrey[300]} width={48}>
              {t('Intent')}
            </Typography>
            <Typography fontSize={12}>{message?.intt}</Typography>
          </Box>
          <Box display={'flex'} alignItems={'center'} gap={0.5}>
            <Typography fontSize={12} color={COLORS.blueGrey[300]} width={48}>
              {t('Agent')}
            </Typography>
            {AgentChips.map((chip) => (
              <AgentChip
                key={chip.type}
                type={chip.type as 'api' | 'pim' | 'retrieval' | 'chat'}
                count={chip.count}
                onSelectAgentChips={handleSelectSourceType}
              />
            ))}
          </Box>
          <Box display={'flex'} alignItems={'center'} gap={1.5}>
            <Box display={'flex'} alignItems={'center'} gap={0.5}>
              <Typography fontSize={12} color={COLORS.blueGrey[300]} width={48}>
                {t('Duration')}
              </Typography>
              <Typography fontSize={12}>
                {formatDuration(message?.duration)}
              </Typography>
            </Box>
            <Divider orientation="vertical" sx={{ height: 12 }} />
            <Box display={'flex'} alignItems={'center'} gap={1}>
              <Typography fontSize={12} color={COLORS.blueGrey[300]}>
                {t('Source')}
              </Typography>
              <Typography fontSize={12}>
                {message?.agentSources.length}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box ml={0.5} mt={1.5}>
          <Typography fontSize={14}>
            {renderHighlightedText((message?.message as string) ?? '', query, {
              activeOccurrence: activeOccurrenceGlobal,
            })}
          </Typography>
          {agentSources.map((agentSource, idx) => {
            const activeForThisMessage =
              active && active.chatId === message.chatId ? active : undefined;
            const sourceKey = `${agentSource.sourceType}:${agentSource.inttId}`;
            const activeTitleOccurrence =
              activeForThisMessage &&
              activeForThisMessage.sourceKey === sourceKey &&
              activeForThisMessage.section === 'source-title'
                ? activeForThisMessage.occurrence
                : undefined;
            const activeContentOccurrence =
              activeForThisMessage &&
              activeForThisMessage.sourceKey === sourceKey &&
              activeForThisMessage.section === 'source-content'
                ? activeForThisMessage.occurrence
                : undefined;

            return (
              <Box key={agentSource.inttId} mt={3}>
                <SourceMessage
                  source={agentSource}
                  query={query}
                  currentMatch={active}
                  activeTitleOccurrence={activeTitleOccurrence}
                  activeContentOccurrence={activeContentOccurrence}
                  onSelectAgentAnswerSource={handleSelectAgentAnswerSource}
                  onSelectResponseUnitId={handleSelectChunkSource}
                />
                {(agentSource.originSource !== null ||
                  agentSource.sourceType === 'api') && (
                  <Stack direction="row" spacing={1} alignItems="center" mt={1}>
                    {/* {agentSource.originSource !== null && (
                  <Typography
                    fontSize={12}
                    color={COLORS.text.primary}
                    border={1}
                    borderColor={COLORS.grey[300]}
                    borderRadius={2}
                    px={1}
                    py={0.5}
                    lineHeight={1}
                    width={'fit-content'}
                    mt={1}
                  >
                      {`출처: ${agentSource.originSource}`}
                  </Typography>
                  )} */}
                    {agentSource.sourceType === 'api' && (
                      <NotOkayBlock
                        convId={currentThreadId ?? ''}
                        chatId={message.chatId.replace(/^asis_/, '')}
                        agentSource={agentSource}
                        question={question}
                        answerSeq={idx}
                      />
                    )}
                  </Stack>
                )}
              </Box>
            );
          })}
        </Box>
      </Paper>
      <Typography
        fontSize={12}
        fontWeight={400}
        color={COLORS.blueGrey[300]}
        display={'flex'}
        alignItems={'center'}
        gap={0.5}
        mb={0.5}
      >
        <AccessTime sx={{ fontSize: 12 }} />
        {format(message?.createdAt, 'HH:mm:ss')}
      </Typography>
    </Box>
  );
});

const SourceMessage = memo(function SourceMessage({
  source,
  query,
  currentMatch,
  activeTitleOccurrence,
  activeContentOccurrence,
  onSelectAgentAnswerSource,
  onSelectResponseUnitId,
}: {
  source: AgentAnswerSource;
  query: string;
  currentMatch?: any; // Đã nhận thẳng object currentMatch từ Component cha
  activeTitleOccurrence?: number;
  activeContentOccurrence?: number;
  onSelectAgentAnswerSource: (type: AgentAnswerSource) => void;
  onSelectResponseUnitId: (
    unitId: ResponseSource['unitId'],
    source: AgentAnswerSource,
  ) => void;
}) {
  const Icon = useMemo(() => {
    switch (source.sourceType) {
      case 'retrieval':
        return RetrievalIcon;
      case 'pim':
        return PimIcon;
      case 'api':
        return ApiIcon;
      case 'chat':
        return ChatIcon;
      default:
        return RetrievalIcon;
    }
  }, [source.sourceType]);

  const handleClickAgentAnswerSource = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelectAgentAnswerSource(source);
    },
    [onSelectAgentAnswerSource, source],
  );

  return (
    <Box
      sx={{
        cursor: 'pointer',
      }}
    >
      <Box
        display={'flex'}
        alignItems={'center'}
        gap={0.5}
        onClick={handleClickAgentAnswerSource}
      >
        <Box
          bgcolor={COLORS.agent[source.sourceType].background}
          borderRadius={99}
          p={0.5}
          width={24}
          height={24}
          display={'flex'}
          alignItems={'center'}
          justifyContent={'center'}
          gap={1}
        >
          <Icon />
        </Box>
        <Typography fontSize={16} fontWeight={600} flex={1}>
          {renderHighlightedText(source.title, query, {
            activeOccurrence: activeTitleOccurrence,
          })}
        </Typography>
        {/* <Typography fontSize={12} color={COLORS.blueGrey[300]}>
          {source.title}
        </Typography> */}
        <Typography
          fontSize={12}
          fontWeight={500}
          color={COLORS.agent[source.sourceType].main}
        >
          {formatDuration(source.duration)}
        </Typography>
        <ChevronRight sx={{ fontSize: 20, color: COLORS.blueGrey[200] }} />
      </Box>
      <Box mt={1} display="flex" flexDirection="column" gap={1}>
        {(!source.responses || source.responses.length === 0) && (
          <Box>
            <Typography
              fontSize={14}
              color={COLORS.blueGrey[900]}
              whiteSpace={'pre-wrap'}
            >
              {renderHighlightedText(source.response ?? '', query, {
                activeOccurrence: activeContentOccurrence,
              })}
            </Typography>
          </Box>
        )}

        {source.responses?.map((resp: any, idx: number) => {
          const content = resp?.responsePerUnit ?? '';

          const isTargetUnit =
            currentMatch &&
            currentMatch.sourceKey ===
              `${source.sourceType}:${source.inttId}` &&
            currentMatch.unitId === resp.unitId;

          const activeLocalOccurrence = isTargetUnit
            ? currentMatch.localOccurrence
            : undefined;

          const handleClickResponse = () => {
            onSelectResponseUnitId?.(resp.unitId, source);
          };

          return (
            <Box key={idx} onClick={handleClickResponse}>
              <Typography
                fontSize={14}
                color={COLORS.blueGrey[900]}
                whiteSpace={'pre-wrap'}
              >
                {renderHighlightedText(content, query, {
                  activeOccurrence: activeLocalOccurrence,
                })}
              </Typography>
            </Box>
          );
        })}
      </Box>
      {/* <Typography
        fontSize={14}
        color={COLORS.blueGrey[900]}
        whiteSpace={'pre-wrap'}
        mt={1}
      >
        {renderHighlightedText(source.response, query, {
          activeOccurrence: activeContentOccurrence,
        })}
      </Typography> */}
    </Box>
  );
});

const NotOkayBlock = memo(function NotOkayBlock({
  convId,
  chatId,
  agentSource,
  question,
  answerSeq,
}: {
  convId: string;
  chatId: string;
  agentSource: AgentAnswerSource;
  question: string;
  answerSeq: number;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = useCallback(() => setIsExpanded((prev) => !prev), []);
  const handleClose = useCallback(() => setIsExpanded(false), []);

  return (
    <Box sx={{ width: '100%', maxWidth: 900 }}>
      <Typography
        fontSize={11}
        color={'#ef5350'}
        border={1}
        borderColor={'#ef5350'}
        borderRadius={4}
        px={1.5}
        py={0.25}
        lineHeight={1.5}
        width={'fit-content'}
        sx={{ cursor: 'pointer', userSelect: 'none' }}
        onClick={toggleExpand}
      >
        Not Okay
      </Typography>
      <NotOkayPanel
        convId={convId}
        chatId={chatId}
        agentSource={agentSource}
        question={question}
        isExpanded={isExpanded}
        onClose={handleClose}
        answerSeq={answerSeq}
      />
    </Box>
  );
});
