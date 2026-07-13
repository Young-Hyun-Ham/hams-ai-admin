'use client';

import { useState, useEffect } from 'react';
import { CircularProgress, Box, Button } from '@mui/material';
import { useRouter } from 'next/navigation';

import type { NavigationItem } from '@/lib/navigation/types';

import NAV_ITEMS from '@/lib/constants/navigation';
import { getNavigationItems } from '@/lib/navigation/index';
import MainLanding from '@/components/MainLanding';
import { useAuthStore } from '@/lib/store/authStore';
import { loginService } from '@/lib/api/services/loginService';

const TARGET_NAV_ID = [
  'knowledge',
  'response-management',
  'settings',
  'customer-support',
];

export default function Main() {
  const [targetNavItems, setTargetNavItems] = useState<NavigationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const { isLoggedIn, checkAuth, logout } = useAuthStore();
  const router = useRouter();

  // 인증 상태 확인 (최우선)
  useEffect(() => {
    checkAuth();
    setAuthChecked(true);
  }, [checkAuth]);

  // 로그인되지 않은 경우 리다이렉트 (인증 확인 완료 후에만)
  useEffect(() => {
    if (authChecked && !isLoggedIn) {
      router.push('/');
    }
  }, [authChecked, isLoggedIn, router]);

  // 네비게이션 로딩 (인증 확인 완료 후)
  useEffect(() => {
    if (!authChecked || !isLoggedIn) return;

    const loadNavigation = async () => {
      try {
        setLoading(true);

        // 1. 기본 네비게이션 먼저 로드
        const fallbackItems = TARGET_NAV_ID.map((id) =>
          (NAV_ITEMS as NavigationItem[]).find((item) => item.id === id),
        )
          .filter((item): item is NavigationItem => !!item)
          .sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

        setTargetNavItems(fallbackItems);

        // 2. API에서 업데이트 시도
        try {
          const items = await getNavigationItems();

          if (items && items.length > 0) {
            const apiFilteredItems = items
              .slice(0, 4)
              .filter((item): item is NavigationItem => !!item)
              .sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

            if (apiFilteredItems.length > 0) {
              setTargetNavItems(apiFilteredItems);
            }
          }
        } catch {
          // API 호출 실패 시 기본 네비게이션 유지
        }
      } catch (error) {
        setTargetNavItems([]);
      } finally {
        setLoading(false);
      }
    };

    loadNavigation();
  }, [authChecked, isLoggedIn]);

  // 로그아웃 핸들러
  const handleLogout = async () => {
    await loginService.logout();
    logout();
    router.replace('/');
  };

  // 인증 확인이 완료되지 않은 경우 - 로딩 표시
  if (!authChecked) {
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

  // 로그인 안됨 - 리다이렉팅 중
  if (!isLoggedIn) {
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

  // 네비게이션 로딩 중
  if (loading) {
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
    <Box position="relative" height="100%">
      {/* 로그아웃 버튼 */}
      <Button
        onClick={handleLogout}
        variant="outlined"
        size="small"
        sx={{
          position: 'absolute',
          top: 16,
          right: 16,
          zIndex: 10,
          minWidth: 'auto',
          padding: '4px 12px',
        }}
      >
        Logout
      </Button>

      <MainLanding items={targetNavItems} />
    </Box>
  );
}
