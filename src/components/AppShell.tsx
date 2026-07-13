'use client';

import { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { usePathname, useSearchParams } from 'next/navigation';

import { MainAppBar } from './MainAppBar';
import SideNavigation from './SideNavigation';
import KnowledgeLayout from './BreadcrumbLayout';
import { breadcrumbFor } from '../lib/navigation';

import { useAuthStore } from '@/lib/store/authStore';
import { useBreadcrumbStore } from '@/lib/store/breadcrumbStore';
import { navigationManager } from '@/lib/navigation/navigationManager';
import { COLORS } from '@/lib/theme';

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const segments = useMemo(() => {
    const hasCategory = searchParams.has('category');

    if (hasCategory) {
      const queryString = searchParams.toString();
      return `${pathname}${queryString ? `?${queryString}` : ''}`
        .split('/')
        .filter(Boolean);
    }
    return pathname.split('/').filter(Boolean);
  }, [pathname, searchParams]);
  const setBreadcrumbs = useBreadcrumbStore((s) => s.setBreadcrumbs);

  // 로그인 페이지인지 확인 (/ 또는 /login)
  const isLoginPage = pathname === '/' || pathname === '/login';

  // 로그인되지 않았거나 로그인 페이지인 경우 AppBar와 네비게이션 숨김
  const showNavigation = isAuthenticated && !isLoginPage;

  const isStandalonePage =
    isLoginPage || ['/home', '/ai-chatbot-test'].includes(pathname);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isLoggedIn) {
        await navigationManager.initialize();
        if (!cancelled) {
          setBreadcrumbs(breadcrumbFor(`/${segments.join('/')}`));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [segments, isLoggedIn]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100vh"
      bgcolor={COLORS.blueGrey[50]}
    >
      {showNavigation && (
        <>
          <MainAppBar onMenuClick={() => setIsDrawerOpen(true)} />
          <SideNavigation open={isDrawerOpen} onOpenChange={setIsDrawerOpen} />
        </>
      )}
      <Box flexGrow={1} overflow="hidden">
        {isStandalonePage ? (
          children
        ) : (
          <KnowledgeLayout>{children}</KnowledgeLayout>
        )}
      </Box>
    </Box>
  );
}
