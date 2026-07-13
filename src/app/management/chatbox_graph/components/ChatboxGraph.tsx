'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button, TextField, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useChatboxStore, CitationIdType } from '../store/useChatboxStore';
import useAlert from '@/lib/hooks/useAlert';
import { COLORS } from '@/lib/theme';
import { chatService } from '@/lib/api/services/chatRetrievalService';
import ReactMarkdown from 'react-markdown';
import { graphPredictionService } from '@/lib/api/services/graphPredictionService';
import { ChatMessage, ChatResponse, ChatAnswer } from '@/lib/types/chat_v2';
import { GraphPredictionRequest } from '@/lib/types/graph';

// --- Markdown & Typewriter Rendering Components ---

interface MarkdownRendererProps {
  text: string;
  renderCitation: (id: CitationIdType, label: string) => React.ReactNode;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  text,
  renderCitation,
}) => {
  if (!text) return null;

  // Convert citations like [ref-1] or [1] into markdown links: [\[1\]](citation:ref-1)
  const processedText = text.replace(
    /\[(ref-)?(\d+)\]/g,
    (match, prefix, num) => {
      return `[\\[${num}\\]](citation:ref-${num})`;
    },
  );

  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => (
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ mt: 2.5, mb: 1, fontSize: '15.5px', color: COLORS.grey[700] }}
          >
            {children}
          </Typography>
        ),
        h2: ({ children }) => (
          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{ mt: 2, mb: 0.5, fontSize: '14.5px', color: COLORS.grey[700] }}
          >
            {children}
          </Typography>
        ),
        h3: ({ children }) => (
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{
              mt: 1.5,
              mb: 0.5,
              fontSize: '13.5px',
              color: COLORS.grey[700],
              pl: 0,
              pt: 0,
              pb: 0,
            }}
          >
            {children}
          </Typography>
        ),
        p: ({ children }) => (
          <Typography
            fontSize="12.5px"
            color={COLORS.grey[700]}
            sx={{ lineHeight: 1.6, mb: 1 }}
          >
            {children}
          </Typography>
        ),
        ul: ({ children }) => (
          <Box
            component="ul"
            sx={{
              pl: 2.5,
              m: 0,
              mb: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            {children}
          </Box>
        ),
        ol: ({ children }) => (
          <Box
            component="ol"
            sx={{
              pl: 2.5,
              m: 0,
              mb: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.5,
            }}
          >
            {children}
          </Box>
        ),
        li: ({ children }) => (
          <Box
            component="li"
            sx={{
              fontSize: '12.5px',
              color: COLORS.grey[700],
              lineHeight: 1.6,
            }}
          >
            {children}
          </Box>
        ),
        hr: () => <Divider sx={{ my: 1.5, borderColor: COLORS.grey[200] }} />,
        code: ({ children }) => (
          <code
            style={{
              backgroundColor: '#f3f4f6',
              padding: '2px 4px',
              borderRadius: '4px',
              fontSize: '11px',
              fontFamily: 'monospace',
              color: '#dc2626',
            }}
          >
            {children}
          </code>
        ),
        a: ({ href, children }) => {
          if (href && href.startsWith('citation:')) {
            const id = href.replace('citation:', '') as CitationIdType;
            const cleanLabel = String(children || '').replace(/\\/g, '');
            return <>{renderCitation(id, cleanLabel)}</>;
          }
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: COLORS.primary.main }}
            >
              {children}
            </a>
          );
        },
      }}
    >
      {processedText}
    </ReactMarkdown>
  );
};

interface TypewriterProps {
  text: string;
  delay?: number;
  renderCitation: (id: CitationIdType, label: string) => React.ReactNode;
}

const Typewriter: React.FC<TypewriterProps> = ({
  text,
  delay = 5,
  renderCitation,
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [hasCompleted, setHasCompleted] = useState(false);

  useEffect(() => {
    let currentIndex = 0;
    const intervalId = setInterval(() => {
      if (currentIndex < text.length) {
        const charsToAppend = Math.min(3, text.length - currentIndex);
        setDisplayedText(
          (prev) =>
            prev + text.substring(currentIndex, currentIndex + charsToAppend),
        );
        currentIndex += charsToAppend;
      } else {
        clearInterval(intervalId);
        setHasCompleted(true);
      }
    }, delay);

    return () => clearInterval(intervalId);
  }, [text, delay]);

  if (hasCompleted) {
    return <MarkdownRenderer text={text} renderCitation={renderCitation} />;
  }

  return (
    <MarkdownRenderer text={displayedText} renderCitation={renderCitation} />
  );
};

interface ChatAnswerCardProps {
  answer: ChatAnswer;
  isNew: boolean;
  renderCitation: (id: CitationIdType, label: string) => React.ReactNode;
}

const ChatAnswerCard: React.FC<ChatAnswerCardProps> = ({
  answer,
  isNew,
  renderCitation,
}) => {
  const { intt, duration = 0, agentSources = [], message } = answer;

  const retrievalCount = agentSources.filter(
    (s) => s.sourceType === 'retrieval',
  ).length;
  const apiCount = agentSources.filter((s) => s.sourceType === 'api').length;
  const pimCount = agentSources.filter((s) => s.sourceType === 'pim').length;
  const chatCount = agentSources.filter((s) => s.sourceType === 'chat').length;

  const formattedDuration =
    duration > 100
      ? (duration / 1000).toFixed(3) + 's'
      : duration.toFixed(3) + 's';

  // Get the main response text (from message field)
  const mainMessageText =
    typeof message === 'string'
      ? message
      : message && typeof message === 'object' && 'message' in message
        ? (message as any).message
        : '';

  return (
    <Box display="flex" flexDirection="column" gap={2.5} width="100%">
      {/* Metadata Box */}
      <Box
        sx={{
          border: `1px solid ${COLORS.primary.states.outlineBorder || '#e2e8f0'}`,
          borderRadius: '8px',
          p: 1.5,
          bgcolor: COLORS.common.white,
          fontSize: '11px',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          color: COLORS.text.secondary,
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Box sx={{ width: 60, fontWeight: 'bold' }}>Intent</Box>
          <Box sx={{ color: COLORS.text.primary, fontWeight: 500 }}>
            {intt || '-'}
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <Box sx={{ width: 60, fontWeight: 'bold' }}>Agent</Box>
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            {retrievalCount > 0 && (
              <Box
                sx={{
                  bgcolor: '#faf5ff',
                  color: '#7e22ce',
                  border: '1px solid #e9d5ff',
                  px: 1,
                  py: 0.25,
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                🗂️ Retrieval{' '}
                <span style={{ opacity: 0.8 }}>{retrievalCount}</span>
              </Box>
            )}
            {apiCount > 0 && (
              <Box
                sx={{
                  bgcolor: '#f0fdf4',
                  color: '#15803d',
                  border: '1px solid #bbf7d0',
                  px: 1,
                  py: 0.25,
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                🌐 API <span style={{ opacity: 0.8 }}>{apiCount}</span>
              </Box>
            )}
            {pimCount > 0 && (
              <Box
                sx={{
                  bgcolor: '#eff6ff',
                  color: '#1d4ed8',
                  border: '1px solid #bfdbfe',
                  px: 1,
                  py: 0.25,
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                👤 PIM <span style={{ opacity: 0.8 }}>{pimCount}</span>
              </Box>
            )}
            {chatCount > 0 && (
              <Box
                sx={{
                  bgcolor: '#fff7ed',
                  color: '#c2410c',
                  border: '1px solid #fed7aa',
                  px: 1,
                  py: 0.25,
                  borderRadius: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                💬 Chat <span style={{ opacity: 0.8 }}>{chatCount}</span>
              </Box>
            )}
            {retrievalCount === 0 &&
              apiCount === 0 &&
              pimCount === 0 &&
              chatCount === 0 && (
                <Box sx={{ color: COLORS.text.primary }}>-</Box>
              )}
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={4}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ width: 60, fontWeight: 'bold' }}>Duration</Box>
            <Box sx={{ color: COLORS.text.primary, fontWeight: 500 }}>
              {formattedDuration}
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ fontWeight: 'bold' }}>Source</Box>
            <Box sx={{ color: COLORS.text.primary, fontWeight: 500 }}>
              {agentSources.length}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main text response */}
      {mainMessageText && (
        <Box sx={{ color: COLORS.grey[700], mt: 0.5 }}>
          {isNew ? (
            <Typewriter
              key={mainMessageText}
              text={mainMessageText}
              renderCitation={renderCitation}
            />
          ) : (
            <MarkdownRenderer
              text={mainMessageText}
              renderCitation={renderCitation}
            />
          )}
        </Box>
      )}

      {/* Sources list */}
      {agentSources.length > 0 && (
        <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
          <Typography
            fontSize="11px"
            fontWeight="bold"
            color={COLORS.text.secondary}
            sx={{ borderBottom: `1px solid ${COLORS.grey[200]}`, pb: 0.5 }}
          >
            Sources & References
          </Typography>
          {agentSources.map((source, index) => {
            const sourceDur =
              source.duration > 100
                ? (source.duration / 1000).toFixed(3) + 's'
                : source.duration.toFixed(3) + 's';
            const isRetrieval = source.sourceType === 'retrieval';

            return (
              <Box
                key={`source-${index}`}
                sx={{
                  borderLeft: `3px solid ${isRetrieval ? '#c084fc' : '#4ade80'}`,
                  pl: 2,
                  py: 0.5,
                }}
              >
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Box
                    sx={{
                      color: isRetrieval ? '#7e22ce' : '#15803d',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {isRetrieval ? '🗂️' : '🌐'}
                  </Box>
                  <Typography
                    fontSize="13px"
                    fontWeight="bold"
                    color={COLORS.text.primary}
                  >
                    {source.title}
                  </Typography>
                  <Typography
                    fontSize="10px"
                    color={COLORS.text.secondary}
                    sx={{
                      ml: 1,
                      bgcolor: COLORS.grey[100],
                      px: 0.75,
                      py: 0.25,
                      borderRadius: '4px',
                    }}
                  >
                    {sourceDur}
                  </Typography>
                  <Typography
                    fontSize="11px"
                    color={COLORS.text.secondary}
                    sx={{ ml: 'auto', cursor: 'pointer' }}
                  >
                    &gt;
                  </Typography>
                </Box>

                <Box sx={{ mt: 1 }}>
                  {isNew ? (
                    <Typewriter
                      key={source.response}
                      text={source.response}
                      renderCitation={renderCitation}
                    />
                  ) : (
                    <MarkdownRenderer
                      text={source.response}
                      renderCitation={renderCitation}
                    />
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default function ChatboxGraph() {
  const { t } = useTranslation();
  const setSelectedCitationId = useChatboxStore((s) => s.setSelectedCitationId);
  const { showSnackbar } = useAlert();

  // State from store
  const messages = useChatboxStore((s) => s.messages);
  const currentThreadId = useChatboxStore((s) => s.currentThreadId);
  const isAwaitingResponse = useChatboxStore((s) => s.isAwaitingResponse);
  const waitingText = useChatboxStore((s) => s.waitingText);

  const createThread = useChatboxStore((s) => s.createThread);
  const addMessage = useChatboxStore((s) => s.addMessage);
  const updateMessageChatId = useChatboxStore((s) => s.updateMessageChatId);
  const updateThreadId = useChatboxStore((s) => s.updateThreadId);
  const setAwaitingResponse = useChatboxStore((s) => s.setAwaitingResponse);
  const setWaitingText = useChatboxStore((s) => s.setWaitingText);

  const [inputValue, setInputValue] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-load latest conversation history on mount
  useEffect(() => {
    /* Temporarily commented out thread history initialization
    const initChat = async () => {
      try {
        setAwaitingResponse(true);
        const res = await chatService.getThreadHistory();
        if (res && res.length > 0) {
          const sorted = [...res].sort((a, b) => new Date(b.upd_dt).getTime() - new Date(a.upd_dt).getTime());
          const latestThread = sorted[0];
          updateThreadId(latestThread.conv_id);
          
          const msgHistory = await chatService.getMessageHistory(latestThread.conv_id);
          const historyMessages: ChatMessage[] = [];
          msgHistory.forEach((msg) => {
            const data = msg?.message;
            if (data) {
              historyMessages.push({
                chatId: data.chatId,
                message: data.message,
                role: data.role as 'user' | 'assistant',
                createdAt: new Date(data.createdAt),
                sessId: data.sessId,
              });
            }
          });
          if (historyMessages.length > 0) {
            useChatboxStore.setState({ messages: historyMessages });
          }
        }
      } catch (err) {
        console.error('Failed to load thread history:', err);
      } finally {
        setAwaitingResponse(false);
      }
    };
    initChat();
    */
  }, [updateThreadId, setAwaitingResponse]);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isAwaitingResponse]);

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || isAwaitingResponse) return;

    let threadId = currentThreadId;
    if (!threadId) {
      const newId = `new-${Date.now()}`;
      createThread(newId);
      threadId = newId;
    }

    const tempUserMsgId = `new-user-${Date.now()}`;
    const userMessage: ChatMessage = {
      chatId: tempUserMsgId,
      message: text,
      role: 'user',
      createdAt: new Date(),
      sessId: '',
    };
    addMessage(userMessage);
    setInputValue('');

    try {
      setAwaitingResponse(true);
      setWaitingText(t('Awaiting Response...'));

      const chatReq: GraphPredictionRequest = {
        ten_id: '1000',
        stg_id: 'DEV',
        question: text,
        conv_id: threadId.startsWith('new') ? '' : threadId,
      };

      let assistantMessageCreated = false;
      const tempAssistantMsgId = `new-assistant-${Date.now()}`;

      for await (const chunk of graphPredictionService.streamGraphPrediction(
        chatReq,
      )) {
        if (!chunk.data) continue;

        let payload: any;
        try {
          payload = JSON.parse(chunk.data);
        } catch (e) {
          console.error('JSON parse error from SSE:', chunk, e);
          continue;
        }

        if (
          payload &&
          typeof payload === 'object' &&
          'event' in payload &&
          'data' in payload
        ) {
          const { event, data } = payload;

          if (event === 'threadInfo') {
            updateThreadId(data.conv_id);
          } else if (event === 'inprogress') {
            setWaitingText(data.chat_prog_msg_cntn || t('In progress...'));
          } else if (event === 'token') {
            const chatRes = data as ChatResponse;
            const resMsg = chatRes.message;

            if (resMsg) {
              if (resMsg.chatId) {
                const realUserMsgId = resMsg.chatId.replace(/^asis_/, '');
                updateMessageChatId(tempUserMsgId, realUserMsgId);
              }

              const assistantMessage: ChatMessage = {
                chatId: resMsg.chatId || tempAssistantMsgId,
                message: resMsg,
                role: 'assistant',
                createdAt: new Date(),
                sessId: resMsg.sessId || '',
                isNew: true,
              };

              if (!assistantMessageCreated) {
                addMessage(assistantMessage);
                assistantMessageCreated = true;
              } else {
                useChatboxStore.setState((state) => ({
                  messages: state.messages.map((m) =>
                    m.chatId === tempAssistantMsgId ||
                    m.chatId === resMsg.chatId
                      ? assistantMessage
                      : m,
                  ),
                }));
              }
            }
          } else if (event === 'error') {
            const errorMessage: ChatMessage = {
              chatId: `error-${Date.now()}`,
              message: t('error_processing'),
              role: 'assistant',
              createdAt: new Date(),
              sessId: '',
            };
            addMessage(errorMessage);
            break;
          }
        }
      }
    } catch (error) {
      console.error('Request failed:', error);
      const errorMessage: ChatMessage = {
        chatId: `error-${Date.now()}`,
        message: t('Request failed. Please try again.'),
        role: 'assistant',
        createdAt: new Date(),
        sessId: '',
      };
      addMessage(errorMessage);
    } finally {
      setAwaitingResponse(false);
      setWaitingText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const renderCitation = (id: CitationIdType, label: string) => {
    return (
      <Box
        component="span"
        onClick={() => setSelectedCitationId(id)}
        sx={{
          cursor: 'pointer',
          bgcolor: COLORS.primary.states.selected,
          color: COLORS.primary.main,
          px: 0.75,
          py: 0.25,
          borderRadius: '4px',
          fontWeight: 'bold',
          fontSize: '11px',
          border: `1px solid ${COLORS.primary.states.outlineBorder}`,
          ml: 0.5,
          display: 'inline-block',
          verticalAlign: 'middle',
          lineHeight: 1,
          transition: 'all 0.15s',
          '&:hover': {
            bgcolor: COLORS.primary.main,
            color: COLORS.common.white,
          },
        }}
      >
        {label}
      </Box>
    );
  };

  const renderMessageContent = (text: string) => {
    const parts = text.split(/(\[ref-\d+\]|\[\d+\])/g);
    return parts.map((part, index) => {
      const citationMatch = part.match(/^\[(ref-)?(\d+)\]$/);
      if (citationMatch) {
        const num = citationMatch[2];
        const id: CitationIdType = `ref-${num}` as CitationIdType;
        return (
          <React.Fragment key={index}>
            {renderCitation(id, `[${num}]`)}
          </React.Fragment>
        );
      }
      return part;
    });
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      bgcolor={COLORS.common.white}
    >
      {/* Chat Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        px={3}
        py={2}
        borderBottom={`1px solid ${COLORS.grey[200]}`}
        bgcolor={COLORS.grey[50]}
        flexShrink={0}
      >
        <Typography
          variant="h6"
          fontSize={14}
          fontWeight="bold"
          color="text.primary"
          display="flex"
          alignItems="center"
          gap={1}
        >
          <span>💬</span> {t('Intelligent Agent')}
        </Typography>
        <Box display="flex" alignItems="center" gap={1.5}>
          <Typography
            fontSize={10}
            color={COLORS.common.blue}
            fontWeight="bold"
          >
            ● {t('Logistics')}
          </Typography>
          <Typography
            fontSize={10}
            color={COLORS.primary.main}
            fontWeight="bold"
          >
            ● {t('Finance')}
          </Typography>
        </Box>
      </Box>

      {/* Chat Messages Log */}
      <Box
        flex={1}
        overflow="auto"
        p={3}
        display="flex"
        flexDirection="column"
        gap={3}
      >
        {messages.map((m, index) => {
          const isUser = m.role === 'user';
          return (
            <Box
              key={`msg-${index}-${m.role}`}
              display="flex"
              flexDirection="column"
              alignItems={isUser ? 'flex-end' : 'flex-start'}
            >
              <Box
                sx={{
                  bgcolor: isUser ? COLORS.blueGrey[900] : '#f0f5ff',
                  border: isUser
                    ? 'none'
                    : `1px solid ${COLORS.primary.states.outlineBorder}`,
                  color: isUser ? COLORS.common.white : 'text.primary',
                  px: 2.5,
                  py: 1.5,
                  borderRadius: isUser
                    ? '16px 16px 0 16px'
                    : '16px 16px 16px 0',
                  fontSize: '13.5px',
                  maxWidth: isUser ? '80%' : '95%',
                  boxShadow: isUser
                    ? '0 4px 6px -1px rgba(0,0,0,0.05)'
                    : '0 1px 3px rgba(0,0,0,0.02)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  width: isUser ? 'auto' : '100%',
                }}
              >
                {isUser ? (
                  typeof m.message === 'string' ? (
                    renderMessageContent(m.message)
                  ) : (
                    JSON.stringify(m.message)
                  )
                ) : (
                  <MarkdownRenderer
                    text={
                      typeof m.message === 'string'
                        ? m.message
                        : m.message &&
                            typeof m.message === 'object' &&
                            'message' in m.message
                          ? (m.message.message as string)
                          : JSON.stringify(m.message)
                    }
                    renderCitation={renderCitation}
                  />
                )}
              </Box>
              <Typography
                fontSize={9}
                color="text.secondary"
                mt={0.5}
                sx={{ textTransform: 'uppercase', fontWeight: 500 }}
              >
                {isUser ? t('Operator') : t('Maritime AI')}
              </Typography>
            </Box>
          );
        })}

        {isAwaitingResponse && waitingText && (
          <Box
            display="flex"
            alignItems="center"
            gap={1.5}
            p={2}
            sx={{
              bgcolor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '12px 12px 12px 0px',
              alignSelf: 'flex-start',
              maxWidth: '80%',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                bgcolor: '#eff6ff',
                color: '#1d4ed8',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                animation: 'pulse-star 2s infinite ease-in-out',
                '@keyframes pulse-star': {
                  '0%': {
                    transform: 'scale(1)',
                    boxShadow: '0 0 0 0 rgba(29, 78, 216, 0.4)',
                  },
                  '70%': {
                    transform: 'scale(1.1)',
                    boxShadow: '0 0 0 6px rgba(29, 78, 216, 0)',
                  },
                  '100%': { transform: 'scale(1)' },
                },
              }}
            >
              ✨
            </Box>
            <Typography
              fontSize={13}
              fontWeight={500}
              color="text.secondary"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              {waitingText}
              <Box
                component="span"
                sx={{ display: 'inline-flex', gap: 0.25, ml: 0.5 }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 3,
                    height: 3,
                    bgcolor: 'currentColor',
                    borderRadius: '50%',
                    animation: 'dot-pulse-1 1.4s infinite',
                    '@keyframes dot-pulse-1': {
                      '0%, 100%': { transform: 'scale(1)', opacity: 0.3 },
                      '50%': { transform: 'scale(1.5)', opacity: 1 },
                    },
                  }}
                />
                <Box
                  component="span"
                  sx={{
                    width: 3,
                    height: 3,
                    bgcolor: 'currentColor',
                    borderRadius: '50%',
                    animation: 'dot-pulse-2 1.4s infinite 0.2s',
                    '@keyframes dot-pulse-2': {
                      '0%, 100%': { transform: 'scale(1)', opacity: 0.3 },
                      '50%': { transform: 'scale(1.5)', opacity: 1 },
                    },
                  }}
                />
                <Box
                  component="span"
                  sx={{
                    width: 3,
                    height: 3,
                    bgcolor: 'currentColor',
                    borderRadius: '50%',
                    animation: 'dot-pulse-3 1.4s infinite 0.4s',
                    '@keyframes dot-pulse-3': {
                      '0%, 100%': { transform: 'scale(1)', opacity: 0.3 },
                      '50%': { transform: 'scale(1.5)', opacity: 1 },
                    },
                  }}
                />
              </Box>
            </Typography>
          </Box>
        )}
        <div ref={bottomRef} />
      </Box>

      {/* Input Bar Area */}
      <Box p={3} borderTop={`1px solid ${COLORS.grey[200]}`} flexShrink={0}>
        <Box
          display="flex"
          alignItems="center"
          bgcolor={COLORS.grey[100]}
          border={`1px solid ${COLORS.grey[200]}`}
          borderRadius="12px"
          p={1}
          sx={{
            transition: 'all 0.2s',
            '&:focus-within': {
              borderColor: COLORS.primary.main,
              bgcolor: COLORS.common.white,
              boxShadow: `0 0 0 2px ${COLORS.primary.states.focusVisible}`,
            },
          }}
        >
          <TextField
            fullWidth
            variant="standard"
            placeholder={t(
              'Query the real-time status of Busan New Port terminal...',
            )}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isAwaitingResponse}
            InputProps={{
              disableUnderline: true,
              sx: {
                px: 2,
                py: 0.5,
                fontSize: '13px',
              },
            }}
          />
          <Button
            variant="contained"
            onClick={handleSend}
            disabled={isAwaitingResponse || !inputValue.trim()}
            sx={{
              bgcolor: COLORS.primary.main,
              '&:hover': { bgcolor: COLORS.primary.dark },
              px: 3,
              py: 1,
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: 'none',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {t('Send Query')}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
