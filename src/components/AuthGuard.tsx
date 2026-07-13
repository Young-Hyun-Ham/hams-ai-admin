'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';

import { useAuthStore } from '@/lib/store/authStore';
import { useLanguageStore } from '@/lib/store/languageStore';
import I18nProvider from '@/components/I18nProvider';
import { COLORS } from '@/lib/theme';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const isAuthHydrated = useAuthStore((s) => s._hasHydrated);

  const currentLanguage = useLanguageStore((s) => s.currentLanguage);
  const isLangHydrated = useLanguageStore((s) => s._hasHydrated);

  const [authChecked, setAuthChecked] = useState(false);
  const isLoginPage = pathname === '/' || pathname === '/login';

  const isHydrated = isAuthHydrated && isLangHydrated;

  // Check auth once
  useEffect(() => {
    checkAuth();
    queueMicrotask(() => {
      setAuthChecked(true);
    });
  }, [checkAuth]);

  // Redirect logic
  useEffect(() => {
    if (!authChecked) return;

    if (!isLoggedIn && !isLoginPage) {
      router.replace('/');
    } else if (isLoggedIn && isLoginPage) {
      router.replace('/home');
    }
  }, [pathname, isLoggedIn, authChecked]);

  // Language
  useEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);

  if (!isHydrated || !authChecked || (!isLoggedIn && !isLoginPage)) {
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
    <I18nProvider isLoggedIn={isLoggedIn} currentLanguage={currentLanguage}>
      {children}
    </I18nProvider>
  );
}
