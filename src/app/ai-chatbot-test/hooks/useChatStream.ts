import { useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  ChatAnswer,
  ChatMessage,
  ChatResponse,
  WaitingMessageProps,
} from '@/lib/types/chat_v2';
import { streamPrediction } from '@/lib/api/server-sse-client';
import { useThreadStore } from '../store/useThreadStore';
import { useStreamStore } from '../store/useStreamStore';

// ─── helpers ───────────────────────────────────────────────────────
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function generateChatId(): string {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  return `new-${Date.now()}_${randomSuffix}`;
}

// ─── hook ──────────────────────────────────────────────────────────
export function useChatStream() {
  const { t } = useTranslation();

  // ── refs (stable across renders, no re-render cost) ──
  const taskQueueRef = useRef<Array<() => Promise<void>>>([]);
  const isProcessingRef = useRef(false);
  const nextAllowedTimeRef = useRef(Date.now());

  // ── queue helpers ──
  const processQueue = useCallback(async () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;
    while (taskQueueRef.current.length > 0) {
      const task = taskQueueRef.current.shift();
      if (task) await task();
    }
    isProcessingRef.current = false;
  }, []);

  const enqueueTask = useCallback(
    (task: () => Promise<void>) => {
      taskQueueRef.current.push(task);
      processQueue();
    },
    [processQueue],
  );

  // ── main send function ──
  const sendMessage = useCallback(
    async (text: string) => {
      // Direct getState() access — avoids subscribing to store changes
      // and guarantees we always read the freshest value at call-time.
      const threadStore = useThreadStore.getState();
      const streamStore = useStreamStore.getState();

      if (streamStore.isAwaitingResponse) return;

      // 1. Ensure a thread exists
      const threadId = generateChatId();
      if (!threadStore.currentThreadId) {
        threadStore.createThread(threadId, 'New Chat');
        threadStore.setCurrentThread(threadId);
      }

      // 2. Add user message
      const userMsgId = generateChatId();
      const userMessage: ChatMessage = {
        chatId: userMsgId,
        message: text,
        role: 'user',
        createdAt: new Date(),
        sessId: '',
      };
      threadStore.addMessage(userMessage);

      // 3. Start streaming
      nextAllowedTimeRef.current = Date.now();

      try {
        streamStore.setAwaitingResponse(true);

        const currentThreadId = useThreadStore.getState().currentThreadId;
        const chatReq = {
          ten_id: '1000',
          stg_id: 'DEV',
          question: text,
          conv_id:
            !currentThreadId || currentThreadId.startsWith('new')
              ? ''
              : currentThreadId,
        };

        for await (const chunk of streamPrediction(chatReq, {
          baseUrl: '',
          path: '/api/v1/chat-retrieval/prediction',
        })) {
          if (!chunk.data) continue;

          let payload: unknown;
          try {
            payload = JSON.parse(chunk.data);
          } catch (e) {
            console.error('JSON parse error from SSE:', chunk, e);
            continue;
          }

          if (
            typeof payload === 'object' &&
            payload !== null &&
            'event' in payload &&
            'data' in payload
          ) {
            const { event, data } = payload as {
              event: string;
              data: unknown;
            };

            if (event === 'threadInfo') {
              const conv = data as {
                conv_ti_cntn: string;
                conv_id: string;
              };
              useThreadStore.getState().updateThreadId(conv.conv_id);
              useThreadStore
                .getState()
                .renameThread(conv.conv_id, conv.conv_ti_cntn);
            } else if (event === 'inprogress') {
              const responseMsg = data as WaitingMessageProps;
              const minDurationMs =
                (responseMsg.chat_prog_min_dp_dur || 0) * 1000;

              enqueueTask(async () => {
                const now = Date.now();
                if (now < nextAllowedTimeRef.current) {
                  await sleep(nextAllowedTimeRef.current - now);
                }
                useStreamStore
                  .getState()
                  .setWaitingText(responseMsg.chat_prog_msg_cntn);
                nextAllowedTimeRef.current = Date.now() + minDurationMs;
              });
            } else if (event === 'token') {
              const responseMsg = data as ChatResponse;

              enqueueTask(async () => {
                const now = Date.now();
                if (now < nextAllowedTimeRef.current) {
                  await sleep(nextAllowedTimeRef.current - now);
                }

                if (responseMsg.message?.chatId) {
                  const newUserMsgId = responseMsg.message.chatId.replace(
                    /^asis_/,
                    '',
                  );
                  useThreadStore
                    .getState()
                    .updateMessageChatId(userMsgId, newUserMsgId);
                }

                useThreadStore.getState().addMessage({
                  ...responseMsg.message,
                  createdAt: new Date(),
                });
              });
            } else if (event === 'error') {
              enqueueTask(async () => {
                const errorMessage: ChatAnswer = {
                  chatId: generateChatId(),
                  message: t('error_processing'),
                  role: 'assistant',
                  createdAt: new Date(),
                  sessId: '',
                  intt: '',
                  duration: 0,
                  agentSources: [],
                };
                useThreadStore.getState().addMessage(errorMessage);
              });
              break;
            }
          }
        }

        // Stream finished — clear waiting state
        enqueueTask(async () => {
          useStreamStore.getState().setAwaitingResponse(false);
          useStreamStore.getState().setWaitingText('');
        });
      } catch (error) {
        console.error('/api/chat request failed:', error);
        const errorMessage: ChatAnswer = {
          chatId: generateChatId(),
          message: '요청 처리 중 오류가 발생했습니다.',
          role: 'assistant',
          createdAt: new Date(),
          sessId: '',
          intt: '',
          duration: 0,
          agentSources: [],
        };
        useThreadStore.getState().addMessage(errorMessage);
        useStreamStore.getState().setAwaitingResponse(false);
        useStreamStore.getState().setWaitingText('');
      }
    },
    [enqueueTask, t],
  );

  return { sendMessage };
}
