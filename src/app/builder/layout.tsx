'use client';

import { Box } from '@mui/material';

import type React from 'react';

import { COLORS } from '@/lib/theme';

/**
 * chatbot에서 사용하는 전역 변수
 */
export const TENANT_ID = '1000'; // 테넌트 ID
export const STAGE_ID = 'DEV'; // 스테이지 ID

export default function ChatbotSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box display={'flex'} flexDirection={'column'} height={'100%'}>
      <Box height={'100%'} display={'flex'} flexDirection={'column'}>
        <Box
          bgcolor={'white'}
          border={1}
          borderColor={COLORS.blueGrey[100]}
          flexGrow={1}
          height={0}
          minHeight={0}
          overflow={'auto'}
          m={1.5}
          borderRadius={2}
          display={'flex'}
          flexDirection={'column'}
        >
          <Box p={1.5} flex={1} minHeight={0}>
            {children}
          </Box>
        </Box>
        <Box id="chatbot-settings-footer" />
      </Box>
    </Box>
  );
}
