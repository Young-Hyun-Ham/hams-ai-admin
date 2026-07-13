'use client';

import { useEffect, useState, useRef } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Box, CircularProgress } from '@mui/material';

import AppShell from '../components/AppShell';

import type { ReactNode } from 'react';

import i18n, { initI18n } from '@/lib/i18n/i18nClient';
import FloatingChatButton from '@/components/FloatingChatButton';

type I18nProviderProps = {
  children: ReactNode;
  isLoggedIn: boolean;
  currentLanguage: string;
};

export default function I18nProvider({
  children,
  isLoggedIn,
  currentLanguage,
}: I18nProviderProps) {
  const [i18nReady, setI18nReady] = useState<boolean>(false);

  useEffect(() => {
    initI18n(isLoggedIn, currentLanguage).then(() => {
      setI18nReady(true);
    });
  }, [isLoggedIn, currentLanguage]);

  if (!i18nReady) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <I18nextProvider i18n={i18n} key={currentLanguage}>
      <AppShell>
        {children}
        <FloatingChatButton />
      </AppShell>
    </I18nextProvider>
  );
}
