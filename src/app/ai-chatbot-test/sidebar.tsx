import {
  Box,
  IconButton,
  Paper,
  Typography,
  ClickAwayListener,
  Menu,
  MenuItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Tooltip,
} from '@mui/material';
import { useState, useMemo, useRef, useEffect, memo, useCallback } from 'react';
import {
  Add,
  DeleteOutline,
  EditOutlined,
  MoreVert,
} from '@mui/icons-material';

import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import { COLORS } from '@/lib/constants/color';
import { useThreadStore, useStreamStore, useChatUIStore } from './store';
import { Thread } from '@/lib/types/chat_v2';
import InputWithLabel from '@/components/common/Input';
import { chatService } from '@/lib/api/services/chatRetrievalService';
import { useTranslation } from 'react-i18next';

// Sidebar widths (px)
const SIDEBAR_CLOSED_WIDTH_PX = 48;
const SIDEBAR_OPEN_WIDTH_PX = 336;
const SIDEBAR_CONTENT_WIDTH_PX = 320;

interface ChatSidebarProps {
  handleThreadClick: (threadId: string) => Promise<void>;
}

export default function ChatSidebar({ handleThreadClick }: ChatSidebarProps) {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const setSelectedAnswer = useChatUIStore((s) => s.setSelectedAnswer);
  const createThread = useThreadStore((s) => s.createThread);
  const threadHistory = useThreadStore((s) => s.threadHistory);
  const currentThreadId = useThreadStore((s) => s.currentThreadId);
  const setCurrentThreadId = useThreadStore((s) => s.setCurrentThreadId);
  const setAwaitingResponse = useStreamStore((s) => s.setAwaitingResponse);
  const setWaitingText = useStreamStore((s) => s.setWaitingText);
  const sidebarWidth = sidebarOpen
    ? SIDEBAR_OPEN_WIDTH_PX
    : SIDEBAR_CLOSED_WIDTH_PX;

  const handleNewChatClick = useCallback(async () => {
    setCurrentThreadId(null);
    setSelectedAnswer(null);
    setAwaitingResponse(false);
    setWaitingText('');
    // setSidebarOpen(false);
  }, [
    setCurrentThreadId,
    setSelectedAnswer,
    setAwaitingResponse,
    setWaitingText,
  ]);

  return (
    <Paper
      aria-label="chat-sidebar"
      aria-expanded={sidebarOpen}
      elevation={6}
      sx={{
        width: sidebarWidth,
        transition: (theme) =>
          theme.transitions.create(['width'], {
            duration: theme.transitions.duration.standard,
            easing: theme.transitions.easing.easeInOut,
          }),
        px: 1,
        py: 1.5,
        borderRadius: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        zIndex: (theme) => theme.zIndex.appBar - 1,
      }}
    >
      <IconButton
        onClick={() => setSidebarOpen((v) => !v)}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        aria-controls="chat-sidebar-content"
        sx={{ alignSelf: 'flex-start' }}
        size="small"
      >
        {sidebarOpen ? (
          <LeftPanelCloseIcon sx={{ fontSize: 20 }} />
        ) : (
          <LeftPanelOpenIcon sx={{ fontSize: 20 }} />
        )}
      </IconButton>
      <Box
        id="chat-sidebar-content"
        aria-hidden={!sidebarOpen}
        mt={1}
        sx={{
          width: SIDEBAR_CONTENT_WIDTH_PX,
          minWidth: SIDEBAR_CONTENT_WIDTH_PX,
          flex: '0 0 auto',
          height: '100%',
          opacity: sidebarOpen ? 1 : 0,
          display: 'flex',
          flexDirection: 'column',
          transition: (theme) =>
            theme.transitions.create(['opacity'], {
              duration: theme.transitions.duration.shorter,
              easing: theme.transitions.easing.easeInOut,
            }),
          pointerEvents: sidebarOpen ? 'auto' : 'none',
        }}
        hidden={!sidebarOpen}
      >
        <Box
          aria-label="new-chat"
          onClick={() => handleNewChatClick()}
          px={1.5}
          py={0.5}
          border={1}
          borderColor={COLORS.primary.states.outlineBorder}
          borderRadius={1}
          color={COLORS.primary.main}
          display={'flex'}
          alignItems={'center'}
          justifyContent={'center'}
          gap={0.5}
          sx={{
            cursor: 'pointer',
            '&:hover': { backgroundColor: COLORS.primary.states.hover },
          }}
        >
          <Add />
          <Typography fontSize={13} fontWeight={500}>
            {t('NEW CHAT')}
          </Typography>
        </Box>
        <Typography
          fontSize={12}
          fontWeight={500}
          color={COLORS.blueGrey[300]}
          mt={2}
          mb={1}
          ml={1}
        >
          {t('History')}
        </Typography>
        <Box
          display={'flex'}
          flexDirection={'column'}
          overflow="auto"
          height="calc(100vh - 185px)"
        >
          <Box>
            {threadHistory.map((thread) => (
              <ChatSidebarItem
                key={thread.threadId}
                isSelected={thread.threadId === currentThreadId}
                thread={thread}
                handleThreadClick={handleThreadClick}
              />
            ))}
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

const ChatSidebarItemComponent = ({
  isSelected = false,
  thread,
  handleThreadClick,
}: {
  isSelected?: boolean;
  thread: Thread;
  handleThreadClick: (threadId: string) => Promise<void>;
}) => {
  const { t } = useTranslation();
  const setCurrentThread = useThreadStore((s) => s.setCurrentThread);
  const removeThread = useThreadStore((s) => s.removeThread);
  const renameThread = useThreadStore((s) => s.renameThread);
  const [isHovered, setIsHovered] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const open = Boolean(anchorEl);
  const menuButtonId = useMemo(
    () => `thread-menu-button-${thread.threadId}`,
    [thread.threadId],
  );
  const currentThreadId = useThreadStore((s) => s.currentThreadId);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    event.preventDefault();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setIsHovered(false);
  };

  const handleMenuItemClick = (action: string) => {
    if (action === 'delete') {
      setDeleteDialogOpen(true);
    } else if (action === 'rename') {
      setIsRenaming(true);
    }
    handleMenuClose();
  };

  const handleDeleteThread = useCallback(async (threadId: string) => {
    try {
      const res = await chatService.deleteThreadItem(threadId);
      return true;
    } catch (err) {
      console.error('Error delete thread:', err);
      alert('Cannot Delete');
      return false;
    }
  }, []);

  const handleDeleteConfirm = async () => {
    const ok = await handleDeleteThread(thread.threadId);
    if (ok) {
      removeThread(thread.threadId);
      setDeleteDialogOpen(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
  };

  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(thread.name);
  const renameInputRef = useRef<HTMLInputElement>(null);

  const handleRename = useCallback(
    async (threadId: string, newName: string) => {
      try {
        const res = await chatService.renameThreadItem({
          conv_id: threadId,
          name: newName,
        });
        return true;
      } catch (err) {
        console.error('Error rename thread:', err);
        alert('Cannot rename');
        return false;
      }
    },
    [],
  );

  const handleRenameKeyDown = async (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === 'Enter') {
      setIsRenaming(false);
      const ok = await handleRename(thread.threadId, renameValue);
      if (ok) {
        renameThread(thread.threadId, renameValue);
      }
    }
    if (e.key === 'Escape') {
      setIsRenaming(false);
      setRenameValue(thread.name);
    }
  };

  const handleClick = useCallback(
    (threadId: string) => {
      if (threadId !== currentThreadId) {
        setCurrentThread(threadId);
        handleThreadClick(threadId);
      }
    },
    [currentThreadId, handleThreadClick],
  );

  // 포커스 효과를 위한 useEffect
  useEffect(() => {
    if (isRenaming && renameInputRef.current) {
      const rafId = requestAnimationFrame(() => {
        renameInputRef.current?.focus();
        renameInputRef.current?.select();
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [isRenaming]);

  return (
    <>
      {isRenaming ? (
        <InputWithLabel
          ref={renameInputRef}
          aria-label="rename-thread-input"
          noLabel
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={handleRenameKeyDown}
          onBlur={() => {
            setIsRenaming(false);
          }}
        />
      ) : (
        <Box
          height={36}
          pl={1}
          bgcolor={isSelected ? COLORS.blueGrey[50] : 'transparent'}
          borderRadius={2}
          sx={{
            cursor: 'pointer',
            '&:hover': { backgroundColor: COLORS.grey[100] },
          }}
          onClick={() => {
            handleClick(thread.threadId);
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => {
            if (!open) {
              setIsHovered(false);
            }
          }}
          display={'flex'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          {/* <Tooltip
            title={thread.name}
            placement="right"
          > */}
          <Typography
            fontSize={14}
            sx={{
              width: '100%',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {thread.name || 'New Chat'}
          </Typography>
          {/* </Tooltip> */}
          {isHovered && (
            <IconButton
              size="small"
              onClick={handleMenuClick}
              id={menuButtonId}
              aria-controls={open ? 'thread-menu' : undefined}
              aria-haspopup={true}
              aria-expanded={open ? 'true' : undefined}
            >
              <MoreVert sx={{ fontSize: 20 }} />
            </IconButton>
          )}
          <Menu
            id="thread-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            keepMounted={false}
            disablePortal
            slotProps={{
              list: {
                'aria-labelledby': menuButtonId,
              },
              paper: {
                sx: {
                  borderRadius: 2,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            disableAutoFocusItem
          >
            <MenuItem onClick={() => handleMenuItemClick('rename')}>
              <EditOutlined
                sx={{ fontSize: 20, color: COLORS.action.active, mr: 1 }}
              />
              <ListItemText slotProps={{ primary: { fontSize: 12 } }}>
                {t('Rename')}
              </ListItemText>
            </MenuItem>
            <MenuItem onClick={() => handleMenuItemClick('delete')}>
              <DeleteOutline
                sx={{ fontSize: 20, color: COLORS.action.active, mr: 1 }}
              />
              <ListItemText slotProps={{ primary: { fontSize: 12 } }}>
                {t('Delete')}
              </ListItemText>
            </MenuItem>
          </Menu>
          <Dialog
            open={deleteDialogOpen}
            onClose={handleDeleteCancel}
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            slotProps={{
              paper: {
                elevation: 1,
                sx: {
                  borderRadius: 4,
                },
              },
            }}
          >
            <DialogTitle
              id="delete-dialog-title"
              sx={{
                padding: 2,
                pb: 1,
              }}
            >
              {t('Delete this chat?')}
            </DialogTitle>
            <DialogContent
              sx={{
                padding: 2,
                borderBottom: `1px solid ${COLORS.blueGrey[100]}`,
              }}
            >
              <DialogContentText id="delete-dialog-description">
                {t('This action will delete')}&ldquo;{thread.name || 'New Chat'}
                &rdquo;
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button
                onClick={handleDeleteCancel}
                variant="outlined"
                size="small"
                sx={{
                  color: 'text.primary',
                  borderColor: 'text.primary',
                  borderRadius: '6px',
                }}
              >
                {t('Cancel')}
              </Button>
              <Button
                onClick={handleDeleteConfirm}
                variant="contained"
                size="small"
              >
                {t('Delete')}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      )}
    </>
  );
};

const ChatSidebarItem = memo(
  ChatSidebarItemComponent,
  (prev, next) =>
    prev.isSelected === next.isSelected && prev.thread === next.thread,
);
