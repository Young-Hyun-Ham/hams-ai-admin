import React, { useMemo, useState } from 'react';
import {
  Box,
  IconButton,
  Typography,
  Chip,
  Card,
  CardContent,
  Stack,
  alpha,
  Collapse,
  Button,
  ButtonBase,
  Tooltip,
} from '@mui/material';
import {
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  AccessTime as AccessTimeIcon,
  Terminal as TerminalIcon,
  ExpandMore as ExpandMoreIcon,
  KeyboardArrowDown,
  KeyboardArrowUp,
  OpenInNew,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

import RetrievalIcon from '@/assets/icon-agent-retrieval.svg';
import PimIcon from '@/assets/icon-agent-pim.svg';
import ApiIcon from '@/assets/icon-agent-api.svg';
import ChatIcon from '@/assets/icon-agent-chat.svg';
import { COLORS } from '@/lib/constants/color';
import { AgentType, ChatMessage, TrackingStep } from '@/lib/types/chat_v2';
import { useThreadStore, useChatUIStore } from '../store';
import useAlert from '@/lib/hooks/useAlert';
import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';

const emptyMessages: ChatMessage[] = [];

const CodeBlock = ({
  content,
  maxWords = 50,
}: {
  content: string | object;
  maxWords?: number;
}) => {
  const { t } = useTranslation();
  const displayContent =
    typeof content === 'string' ? content : JSON.stringify(content, null, 2);

  const words = displayContent.split(/\s+/); // split theo whitespace
  const truncatedContent =
    words.length > maxWords
      ? words.slice(0, maxWords).join(' ') + '...'
      : displayContent + '...';

  return (
    <Box
      sx={{
        bgcolor: '#1e1e1e',
        color: '#d4d4d4',
        p: 1.5,
        borderRadius: 1,
        mt: 1,
        border: '1px solid #333',
        overflowX: 'auto',
      }}
    >
      <Typography
        component="pre"
        variant="caption"
        sx={{ m: 0, whiteSpace: 'pre-wrap' }}
      >
        {truncatedContent}
      </Typography>
    </Box>
  );
};

// Component for collapsible sections
const CollapsibleSection = ({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Box mb={3}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        onClick={() => setIsOpen(!isOpen)}
        sx={{
          cursor: 'pointer',
          mb: 1,
          '&:hover .MuiTypography-root': { color: 'text.primary' },
        }}
      >
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight="bold"
          textTransform="uppercase"
          fontSize={11}
        >
          {title}
        </Typography>
        <IconButton size="small" sx={{ p: 0.5 }}>
          {isOpen ? (
            <KeyboardArrowUp fontSize="small" />
          ) : (
            <KeyboardArrowDown fontSize="small" />
          )}
        </IconButton>
      </Stack>
      <Collapse in={isOpen} timeout="auto" unmountOnExit>
        {children}
      </Collapse>
    </Box>
  );
};

function getAgentText(type: AgentType) {
  return (() => {
    switch (type) {
      case 'api':
        return 'API';
      case 'pim':
        return 'PIM';
      case 'retrieval':
        return 'Retrieval';
      case 'chat':
        return 'Chat';
      case 'tbd':
        return 'TBD';
      default:
        return type;
    }
  })();
}

// Component for individual Trace/Loop steps
const TraceStepItem = ({
  step,
  question,
  isLast,
}: {
  step: TrackingStep;
  question: string;
  isLast: boolean;
}) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(true); // Default loop open
  const router = useRouter();
  const { showAlert } = useAlert();
  const setApiMainParams = useApiMainStore((s) => s.setApiMainParams);

  const getAgentColor = (type: AgentType) => {
    const icon = (() => {
      switch (type) {
        case 'api':
          return <ApiIcon />;
        case 'pim':
          return <PimIcon />;
        case 'retrieval':
          return <RetrievalIcon />;
        case 'chat':
          return <ChatIcon />;
      }
    })();

    const agentLabel = t(getAgentText(type));
    return {
      main: COLORS.agent[type].main,
      bg: COLORS.agent[type].background,
      label: agentLabel,
      icon: icon,
    };
  };

  const agentStyle = getAgentColor(step.agentType);

  const handleOpenEditAPI = async () => {
    try {
      // const apiId = step.details.apiDefnId
      const apiId = 'API20251028044504001';
      if (apiId) {
        console.log(question);
        setApiMainParams({
          routerId: '',
          apiId,
          userQuestion: question,
          paramSetId: '',
        });
        router.push(`/management/api-main`);
      } else {
        showAlert('error', 'Error', 'There are no API Defination');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Error', 'Error fetching edit URL');
    }
  };

  const handleOpenEditIntent = async () => {
    try {
      const res = step.details.inttId;
      if (res) {
        router.push(`/management/intent?id=${res}`);
      } else {
        showAlert('error', 'Error', 'There are no Intent');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Error', 'Error fetching edit URL');
    }
  };

  return (
    <Box sx={{ position: 'relative', mb: isLast ? 0 : 3, pl: 3, zIndex: 1 }}>
      {/* Dot */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          top: 14,
          width: 16,
          height: 16,
          borderRadius: '50%',
          bgcolor: 'white',
          border: `3px solid ${agentStyle.main}`,
          transform: 'translateX(-50%)',
          zIndex: 2,
        }}
      />

      {/* Card Wrapper */}
      <Card variant="outlined" sx={{ overflow: 'visible' }}>
        {/* Header of Step (Clickable to toggle) */}
        <ButtonBase
          onClick={() => setExpanded(!expanded)}
          sx={{
            width: '100%',
            display: 'block',
            textAlign: 'left',
            bgcolor: 'grey.50',
            borderBottom: expanded ? '1px solid' : 'none',
            borderColor: 'divider',
            transition: 'border-bottom 0.2s',
          }}
        >
          <Box
            sx={{
              px: 1.5,
              py: 1,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box
                sx={{
                  transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                  transition: 'transform 0.2s',
                  display: 'flex',
                  color: 'text.secondary',
                }}
              >
                <ExpandMoreIcon fontSize="small" />
              </Box>
              <Typography variant="subtitle2" fontWeight="bold" fontSize={13}>
                {step.loopName}
              </Typography>
            </Stack>

            <Chip
              label={agentStyle.label}
              icon={agentStyle.icon}
              size="small"
              sx={{
                bgcolor: agentStyle.bg,
                color: agentStyle.main,
                fontWeight: 600,
                fontSize: '0.65rem',
                height: 20,
                '& .MuiChip-icon': {
                  color: 'inherit',
                  fontSize: '14px !important',
                },
              }}
            />
          </Box>
        </ButtonBase>

        {/* Body of Step (Collapsible) */}
        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
            <Typography variant="body2" mb={1.5} fontSize={13}>
              {step.query}
            </Typography>

            {/* Metadata Grid */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 1,
                mb: 1.5,
              }}
            >
              <Box
                sx={{
                  bgcolor: 'grey.50',
                  p: 0.8,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  fontSize={10}
                >
                  {step.agentType === 'retrieval'
                    ? t('Docs Found')
                    : step.agentType === 'api'
                      ? t('URL')
                      : step.agentType === 'pim'
                        ? t('Keyword')
                        : t('Relevance')}
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  fontSize={12}
                  sx={{ wordBreak: 'break-all' }}
                >
                  {step.agentType === 'retrieval'
                    ? `${step.details.docsFound || 0} ${
                        step.details.source ? `(${step.details.source})` : ''
                      }`
                    : step.agentType === 'api'
                      ? step.details.url || '-'
                      : step.details.relevance || '-'}
                </Typography>
              </Box>

              <Box
                sx={{
                  bgcolor: 'grey.50',
                  p: 0.8,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  fontSize={10}
                >
                  {t('Intent ID')}
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="primary.main"
                  sx={{ fontSize: 12 }}
                >
                  {step.details.inttId || ''}
                </Typography>
              </Box>
            </Box>

            {/* Output Section */}
            <Stack direction="row" alignItems="center" spacing={0.5} mb={0.5}>
              <TerminalIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight="bold"
                fontSize={10}
              >
                {step.agentType === 'retrieval' && t('CONTEXT FETCHED')}
                {step.agentType === 'api' && t('API RESULT')}
                {step.agentType === 'pim' && t('PIM RESULT')}
                {step.agentType === 'chat' && t('CHAT RESPONSE')}
                {step.agentType === 'tbd' && t('RESULT')}
              </Typography>
            </Stack>

            <CodeBlock content={step.details.outputRaw} />

            {/* Action Buttons for API */}
            {step.agentType === 'api' && (
              <Box pt={1.5} display={'flex'} gap={1.5}>
                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  endIcon={<OpenInNew sx={{ fontSize: 20 }} />}
                  onClick={handleOpenEditIntent}
                >
                  {t('Edit Intent')}
                </Button>
                <Button
                  fullWidth
                  size="small"
                  variant="contained"
                  endIcon={<OpenInNew sx={{ fontSize: 20 }} />}
                  onClick={handleOpenEditAPI}
                >
                  {t('Edit API')}
                </Button>
              </Box>
            )}
          </CardContent>
        </Collapse>
      </Card>
    </Box>
  );
};

function formatDuration(duration: number) {
  const seconds = Math.floor(duration / 1000);
  const milliseconds = duration % 1000;
  return `${seconds}.${milliseconds.toString().padStart(3, '0')}s`;
}
// --- 4. MAIN COMPONENT ---

export default function DataTrackingViewer() {
  const { t } = useTranslation();
  const isOpen = useChatUIStore((s) => s.isDataTrackingViewer);
  const trackingData = useChatUIStore((s) => s.trackingData);

  const close = useChatUIStore((s) => s.closeDataTrackingViewer);
  const setSelectedAnswer = useChatUIStore((s) => s.setSelectedAnswer);
  const selectedAnswer = useChatUIStore((s) => s.selectedAnswer);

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
  if (!isOpen) return null;
  if (!trackingData) return null;

  return (
    <Box
      width={'100%'}
      maxWidth={'520px'}
      bgcolor={'white'}
      borderLeft={1}
      borderColor={COLORS.blueGrey[100]}
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      mx="auto" // Center if full width
      sx={{
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      {/* --- HEADER --- */}
      <Box
        px={2}
        py={1.5}
        display={'flex'}
        flexDirection={'column'}
        borderBottom={1}
        borderColor="divider"
        bgcolor={'white'}
        zIndex={10}
      >
        <Box
          display={'flex'}
          justifyContent={'space-between'}
          alignItems="center"
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography fontSize={18} fontWeight={600} color="text.primary">
              {t('Data Tracking')}
            </Typography>
          </Stack>
          <IconButton
            size="small"
            onClick={() => {
              setSelectedAnswer(null);
              close();
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" mt={1}>
          <Chip
            icon={<CheckCircleIcon />}
            label={trackingData.status}
            size="small"
            color="success"
            sx={{
              height: 24,
              bgcolor: alpha(COLORS.success.main, 0.1),
              color: COLORS.success.main,
              fontWeight: 'bold',
              '& .MuiChip-icon': { color: 'inherit' },
            }}
          />
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <AccessTimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              {t('Duration')}:{' '}
              {formatDuration(
                selectedAnswer?.duration ? selectedAnswer.duration : 0,
              )}
            </Typography>
          </Stack>
          <Tooltip title={trackingData.sessionId} arrow>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ ml: 'auto !important', cursor: 'pointer' }}
            >
              {t('ID')}: {trackingData.sessionId.slice(0, 20)}...
            </Typography>
          </Tooltip>
        </Stack>
      </Box>

      {/* --- SCROLLABLE CONTENT --- */}
      <Box flex={1} p={2}>
        {/* 1. User Input Section (Collapsible) */}
        <CollapsibleSection title={'1. ' + t('User Input')}>
          <Card variant="outlined" sx={{ bgcolor: 'grey.50' }}>
            <CardContent sx={{ p: '12px !important' }}>
              <Typography variant="body2" fontWeight={500} color="text.primary">
                {trackingData.userInput}
              </Typography>
            </CardContent>
          </Card>
        </CollapsibleSection>

        {/* 2. Decomposed Plan Section (Collapsible) */}
        <CollapsibleSection title={'2. ' + t('Decomposed Plan')}>
          <Box
            sx={{
              bgcolor: '#eff6ff',
              p: 1.5,
              borderRadius: 2,
              border: '1px solid #dbeafe',
            }}
          >
            <Stack spacing={1}>
              {trackingData.decomposedPlan.map(
                (plan: string, index: number) => (
                  <Stack
                    key={index}
                    direction="row"
                    spacing={1}
                    alignItems="start"
                  >
                    <Box
                      sx={{
                        minWidth: 18,
                        height: 18,
                        bgcolor: '#bfdbfe',
                        color: '#1e40af',
                        borderRadius: 0.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.65rem',
                        fontWeight: 'bold',
                        mt: 0.3,
                      }}
                    >
                      {index + 1}
                    </Box>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      fontSize={13}
                    >
                      {plan}
                    </Typography>
                  </Stack>
                ),
              )}
            </Stack>
          </Box>
        </CollapsibleSection>

        {/* 3. Execution Timeline Section (Collapsible) */}
        <CollapsibleSection title={'3. ' + t('Execution Trace')}>
          <Box sx={{ position: 'relative', pl: 1 }}>
            {/* Vertical Line */}
            <Box
              sx={{
                position: 'absolute',
                left: 7,
                top: 0,
                bottom: 0,
                width: 2,
                bgcolor: 'divider',
                zIndex: 0,
              }}
            />

            {/* Loop Steps (Each is Collapsible) */}
            {trackingData.steps.map((step: TrackingStep, index: number) => (
              <TraceStepItem
                key={step.id}
                question={question}
                step={step}
                isLast={index === trackingData.steps.length - 1}
              />
            ))}
          </Box>
        </CollapsibleSection>
      </Box>
    </Box>
  );
}
