'use client';

import { Box, IconButton, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Close } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

import ChatSidebar from './sidebar';
import ChatInput from './input';
import UserMessage from './components/UserMessage';
import ResponseMessage from './components/ResponseMessage';
import SearchField from './components/SearchField';
import WaitingMessage from './components/WaitingMessage';
import SidePanels from './components/SidePanels';

import ChatIcon from '@/assets/icon-ai-chat.svg';
import { COLORS } from '@/lib/theme';
import { ChatAnswer, ChatMessage, Thread } from '@/lib/types/chat_v2';
import EmptyChatLayer from '@/assets/img-empty-chat.svg';
import { useThreadStore, useStreamStore } from './store';
import { chatService } from '@/lib/api/services/chatRetrievalService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';

export default function Chat() {
  const currentThreadId = useThreadStore((s) => s.currentThreadId);
  const threadHistory = useThreadStore((s) => s.threadHistory);
  const messages = useMemo(() => {
    if (!currentThreadId) return [];
    return (
      threadHistory.find((t) => t.threadId === currentThreadId)?.messages ?? []
    );
  }, [currentThreadId, threadHistory]);

  const loading = useStreamStore((s) => s.isLoading);
  const setIsLoading = useStreamStore((s) => s.setIsLoading);
  const isAwaiting = useStreamStore((s) => s.isAwaitingResponse);
  const waitingText = useStreamStore((s) => s.waitingText);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const setTheadHistorys = useThreadStore((s) => s.setThreadHistorys);
  const clearMessage = useThreadStore((s) => s.clearMessageThread);
  const addMessages = useThreadStore((s) => s.addMessages);

  const prevIsAwaitingRef = useRef(isAwaiting);
  const prevMsgLenRef = useRef(messages.length);
  useEffect(() => {
    const prevIsAwaiting = prevIsAwaitingRef.current;
    const prevMsgLen = prevMsgLenRef.current;

    if (messages.length > prevMsgLen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (isAwaiting && !prevIsAwaiting) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (!isAwaiting && prevIsAwaiting) {
      bottomRef.current?.scrollIntoView({ behavior: 'auto' });
    }

    prevIsAwaitingRef.current = isAwaiting;
    prevMsgLenRef.current = messages.length;
  }, [messages.length, isAwaiting]);

  const loadThreadHistory = useCallback(async () => {
    try {
      if (useThreadStore.getState().threadHistory.length) return;
      setIsLoading(true);
      const res = await chatService.getThreadHistory();
      const threadHistorys: Thread[] = res.map((c) => ({
        threadId: c.conv_id,
        name: c.conv_ti_cntn,
        description: '',
        createdAt: c.cre_dt,
        updatedAt: c.upd_dt,
        messages: [],
      }));
      setTheadHistorys(threadHistorys);
    } catch (err) {
      console.error('Error fetching:', err);
    } finally {
      setIsLoading(false);
    }
  }, [setTheadHistorys]);

  const handleThreadClick = useCallback(
    async (threadId: string) => {
      if (threadId) {
        try {
          const thread = threadHistory.find((t) => t.threadId === threadId);
          if (
            thread &&
            Array.isArray(thread.messages) &&
            thread.messages.length > 0
          ) {
            return;
          }
          setIsLoading(true);
          clearMessage(threadId);
          const res = await chatService.getMessageHistory(threadId);
          if (res.length > 0) {
            const historyMessages: ChatMessage[] = [];
            res.forEach((msg) => {
              const data = msg?.message;
              if (data) {
                historyMessages.push({ ...data });
              }
            });
            if (historyMessages.length > 0) {
              addMessages(historyMessages);
            }
          }
        } catch (err) {
          console.error('Failed to save:', err);
        } finally {
          setIsLoading(false);
        }
      }
    },
    [threadHistory],
  );

  useEffect(() => {
    loadThreadHistory();
  }, [loadThreadHistory]);

  return (
    <Box display="flex" height="100%" position="relative" bgcolor="#F7F6FF">
      <AppLoadingOverlay loading={loading} />
      <ChatSidebar handleThreadClick={handleThreadClick} />
      <Box
        display="flex"
        flexDirection="column"
        height="100%"
        flex={1}
        sx={{
          background: COLORS.gradient.primary,
        }}
      >
        <Box
          aria-label="chat-header"
          display="flex"
          alignItems="center"
          gap={1.5}
          px={2}
          py={1.5}
        >
          <ChatIcon />
          <Typography variant="h6" flex={1}>
            AI Chat
          </Typography>
          <SearchField />
          <IconButton
            onClick={() => {
              router.back();
            }}
          >
            <Close sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
        <Box
          aria-label="chat-content"
          flexGrow={1}
          height={0}
          minHeight={0}
          overflow={messages.length === 0 ? 'hidden' : 'auto'}
          display="flex"
          flexDirection="column"
          sx={{ overflowAnchor: 'none', scrollbarGutter: 'stable' }}
        >
          <Box p={2} display="flex" flexDirection="column" gap={2.5}>
            {messages.length === 0 ? (
              <EmptyChat />
            ) : (
              <AnimatePresence initial={false}>
                {messages.map((m, index) => (
                  <motion.div
                    key={`msg-${index}-${m.role}`}
                    data-chat-id={m.chatId}
                    style={{
                      alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                      width: 'fit-content',
                    }}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    {m.role === 'user' ? (
                      <UserMessage message={m} />
                    ) : (
                      <ResponseMessage
                        message={m as ChatAnswer}
                        question={
                          (messages[index - 1]?.message as string) || ''
                        }
                      />
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
            <AnimatePresence initial={false}>
              {isAwaiting && (
                <motion.div
                  key="waiting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.12, ease: 'easeOut' }}
                >
                  <WaitingMessage message={waitingText} />
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={bottomRef} />
          </Box>
        </Box>
        <ChatInput />
      </Box>
      <SidePanels />
    </Box>
  );
}

const EmptyChat = () => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={2}
      alignItems="center"
      justifyContent="center"
      height="100%"
      minHeight="calc(100vh - 200px)"
    >
      <EmptyChatLayer />
      <Typography
        fontSize={24}
        fontWeight={400}
        lineHeight={'116%'}
        textAlign="center"
        color={COLORS.primary.states.focusVisible}
      >
        Everything You Want to Know
        <br /> about Allegro NX
      </Typography>
    </Box>
  );
};
