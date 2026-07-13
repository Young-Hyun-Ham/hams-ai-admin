'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import ChatboxGraph from './components/ChatboxGraph';
import RightPanel from './components/RightPanel';
import { useChatboxStore } from './store/useChatboxStore';
import { COLORS } from '@/lib/theme';
import FooterArea from '@/components/common/FooterArea';

export default function ChatboxGraphPage() {
  const { t } = useTranslation();

  // Split-pane Resizer States
  const [leftWidthPercent, setLeftWidthPercent] = useState(60);
  const isResizingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Handle pointer down on resizer
  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!isResizingRef.current || !containerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const relativeX = e.clientX - containerRect.left;
      const widthPercent = (relativeX / containerRect.width) * 100;

      // Enforce limits between 20% and 80%
      if (widthPercent >= 20 && widthPercent <= 80) {
        setLeftWidthPercent(widthPercent);
      }
    };

    const handlePointerUp = () => {
      if (isResizingRef.current) {
        isResizingRef.current = false;
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto';
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ overflow: 'hidden' }}
    >
      {/* Top Header */}
      <Box
        component="header"
        height={56}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        px={3}
        bgcolor={COLORS.common.white}
        borderBottom={`1px solid ${COLORS.grey[200]}`}
        sx={{ zIndex: 10, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        flexShrink={0}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box
            sx={{
              width: 36,
              height: 36,
              bgcolor: COLORS.indigo[900],
              color: COLORS.common.white,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: '18px',
            }}
          >
            R
          </Box>
          <Typography
            variant="h6"
            fontSize={15}
            fontWeight="bold"
            sx={{ tracking: '-0.025em' }}
          >
            {t('Maritime')}{' '}
            <span style={{ color: COLORS.primary.main }}>
              {t('RAG Intelligence')}
            </span>
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                bgcolor: COLORS.success.main,
                borderRadius: '50%',
                display: 'inline-block',
              }}
            />
            <Typography fontSize={11} fontWeight="bold" color="text.secondary">
              {t('BUSAN NEW PORT CONNECTED')}
            </Typography>
          </Box>
          <Box sx={{ width: '1px', height: 16, bgcolor: COLORS.grey[200] }} />
          <Button
            variant="contained"
            sx={{
              bgcolor: COLORS.grey[100],
              color: COLORS.grey[700],
              height: '28px',
              fontSize: '11px',
              fontWeight: 'bold',
              borderRadius: '6px',
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': {
                bgcolor: COLORS.grey[200],
                boxShadow: 'none',
              },
            }}
          >
            {t('SYSTEM LOG')}
          </Button>
        </Box>
      </Box>

      {/* Main Split Layout */}
      <Box
        ref={containerRef}
        flex={1}
        display="flex"
        minHeight={0}
        sx={{ overflow: 'hidden', position: 'relative' }}
      >
        {/* Left Panel: Chatbox */}
        <Box
          sx={{
            width: `${leftWidthPercent}%`,
            height: '100%',
            overflow: 'hidden',
          }}
        >
          <ChatboxGraph />
        </Box>

        {/* Resizer bar */}
        <Box
          onPointerDown={handlePointerDown}
          sx={{
            width: '8px',
            height: '100%',
            cursor: 'col-resize',
            bgcolor: COLORS.grey[200],
            transition: 'background-color 0.2s',
            zIndex: 5,
            '&:hover': {
              bgcolor: COLORS.primary.main,
            },
            '&:active': {
              bgcolor: COLORS.primary.dark,
            },
          }}
        />

        {/* Right Panel: Tabs */}
        <Box
          sx={{
            width: `${100 - leftWidthPercent}%`,
            height: '100%',
            overflow: 'hidden',
          }}
        >
          <RightPanel />
        </Box>
      </Box>

      <FooterArea />
    </Box>
  );
}
