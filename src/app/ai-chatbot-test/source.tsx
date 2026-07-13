'use client';

import { Box, IconButton, Typography } from '@mui/material';
import { Close } from '@mui/icons-material';

import { AgentFilterChip } from './components/Chips';
import { ApiSource, RetrievalSource } from './components/Sources';

import { COLORS } from '@/lib/theme';
import { useThreadStore, useChatUIStore } from './store';
import {
  RetrievalAnswerSource,
  AgentAnswerSource,
  ApiAnswerSource,
  ChatMessage,
} from '@/lib/types/chat_v2';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';

const emptyMessages: ChatMessage[] = [];

export default function Source() {
  const { t } = useTranslation();
  const setSelectedAnswer = useChatUIStore((s) => s.setSelectedAnswer);
  const selectedAnswer = useChatUIStore((s) => s.selectedAnswer);
  const setSelectedChunkIDs = useChatUIStore((s) => s.setSelectedChunkIDs);
  const setSelectedAgentAnswerSource = useChatUIStore(
    (s) => s.setSelectedAgentAnswerSource,
  );
  const selectedSourceTypes = useChatUIStore((s) => s.selectedSourceTypes);
  const selectedChunkIDs = useChatUIStore((s) => s.selectedChunkIDs);
  const toggleSelectedSourceType = useChatUIStore(
    (s) => s.toggleSelectedSourceType,
  );

  const currentMessages =
    useThreadStore((s) => {
      const thread = s.currentThreadId
        ? s.threadHistory.find((t) => t.threadId === s.currentThreadId)
        : null;
      return thread?.messages;
    }) ?? emptyMessages;

  const question = useMemo(() => {
    if (!selectedAnswer) return '';
    const idx = currentMessages.findIndex(
      (m) => m.chatId === selectedAnswer.chatId,
    );
    if (idx > 0 && currentMessages[idx - 1].role === 'user') {
      return currentMessages[idx - 1].message as string;
    }
    return '';
  }, [currentMessages, selectedAnswer]);

  const AgentChips = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of selectedAnswer?.agentSources ?? []) {
      const existing = map.get(s.sourceType);
      map.set(s.sourceType, (existing ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([type, count]) => ({
      type,
      count,
    }));
  }, [selectedAnswer?.agentSources]);

  return (
    <Box
      bgcolor={'white'}
      borderLeft={1}
      borderColor={COLORS.blueGrey[100]}
      minWidth={488 + 16 + 16}
      maxWidth={488 + 16 + 16}
      px={2}
      display={'flex'}
      flexDirection={'column'}
      overflow={'auto'}
    >
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
        mt={1.5}
      >
        <Typography fontSize={20} fontWeight={500}>
          {t('Source')}
        </Typography>
        <IconButton
          size="small"
          onClick={() => {
            setSelectedChunkIDs([]);
            setSelectedAnswer(null);
            setSelectedAgentAnswerSource(null);
          }}
        >
          <Close sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
      <Box display={'flex'} alignItems={'center'} gap={0.5} mt={1.5}>
        {AgentChips.map((chip) => (
          <AgentFilterChip
            key={chip.type}
            type={chip.type as 'api' | 'pim' | 'retrieval' | 'chat'}
            count={chip.count}
            checked={selectedSourceTypes.includes(
              chip.type as AgentAnswerSource['sourceType'],
            )}
            onToggle={toggleSelectedSourceType}
          />
        ))}
      </Box>
      <Box display={'flex'} flexDirection={'column'} gap={1} my={2}>
        {selectedAnswer?.agentSources
          .slice()
          // .sort((a, b) => a.sourceRank - b.sourceRank)
          // .filter((source) => selectedChunkIDs.includes(source.inttId))
          .flatMap((source) =>
            source.responses
              .filter(
                (item, index, self) =>
                  index === self.findIndex((t) => t.unitId === item.unitId),
              )
              .map((item, index) => {
                if (
                  source.sourceType === 'retrieval' &&
                  selectedChunkIDs.includes(item.unitId)
                ) {
                  return (
                    <RetrievalSource
                      key={`${item.unitId}-${index}`}
                      source={item as RetrievalAnswerSource}
                    />
                  );
                }

                if (
                  source.sourceType === 'api' &&
                  selectedChunkIDs.includes(item.unitId)
                ) {
                  return (
                    <ApiSource
                      key={`${item.unitId}-${index}`}
                      source={item as ApiAnswerSource}
                      question={question}
                    />
                  );
                }

                // if (source.sourceType === 'pim') {
                //   return (
                //     <PimSource
                //       key={`${source.sourceId}-${index}`}
                //       source={item}
                //     />
                //   );
                // }

                // if (source.sourceType === 'chat') {
                //   return (
                //     <ChatSource
                //       key={`${source.sourceId}-${index}`}
                //       source={item}
                //     />
                //   );
                // }

                return null;
              }),
          )}
      </Box>
    </Box>
  );
}
