'use client';

import { ArrowDropDown } from '@mui/icons-material';
import { Box, Breadcrumbs, Typography } from '@mui/material';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type React from 'react';

import { COLORS } from '@/lib/theme';
import { useHeaderStore } from '@/lib/store/headerStore';
import {
  NestedDropdownMenu,
  MenuItemData,
} from '@/components/NestedDropdownMenu';
import { NavigationItem } from '@/lib/types/navigation';
import { siblingsFor } from '@/lib/navigation';
import { useTitleStore } from '@/lib/store/titleStore';
import { useBreadcrumbStore } from '@/lib/store/breadcrumbStore';

/**
 * NavigationItem을 MenuItemData로 변환하는 유틸리티 함수
 */
const convertNavItemsToMenuItems = (
  navItems: NavigationItem[],
  t: (key: string, options?: any) => string,
  basePath: string = '',
): MenuItemData[] => {
  return navItems.map((item) => ({
    id: item.id,
    label: t(item.label, { defaultValue: item.label }),
    href: `/${item.path}`,
    children: item.children
      ? convertNavItemsToMenuItems(
          item.children,
          t,
          basePath ? `${basePath}/${item.id}` : `/${item.id}`,
        )
      : undefined,
    disabled: false,
  }));
};

/**
 * 현재 브레드크럼 레벨에서 사용 가능한 네비게이션 아이템들을 찾는 함수
 */
const getAvailableItemsAtLevel = (
  breadcrumbIds: string[],
  segments: string[],
  breadcrumbIndex: number,
): NavigationItem[] =>
  siblingsFor(breadcrumbIds, `/${segments.join('/')}`, breadcrumbIndex);

const KnowledgeBreadcrumbs = ({
  headerNode,
  titleNode,
}: {
  headerNode?: React.ReactNode;
  titleNode?: React.ReactNode;
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useMemo(
    () => pathname.split('/').filter(Boolean),
    [pathname],
  );

  // 드롭다운 메뉴 상태 관리
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);
  const breadcrumbRefs = useRef<(HTMLElement | null)[]>([]);
  const breadcrumbs = useBreadcrumbStore((s) => s.breadcrumbs);

  /**
   * 브레드크럼 클릭 시 드롭다운 메뉴 토글
   */
  const handleBreadcrumbClick = useCallback(
    (index: number) => (event: React.MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();

      if (openMenuIndex === index) {
        setOpenMenuIndex(null);
      } else {
        setOpenMenuIndex(index);
      }
    },
    [openMenuIndex],
  );

  /**
   * 메뉴 닫기
   */
  const handleCloseMenu = useCallback(() => {
    setOpenMenuIndex(null);
  }, []);

  /**
   * 메뉴 아이템 클릭 시 네비게이션 처리
   */
  const handleMenuItemClick = useCallback(
    (item: MenuItemData) => {
      if (item.href) {
        router.push(item.href);
      }
      handleCloseMenu();
    },
    [router, handleCloseMenu],
  );

  /**
   * 현재 열린 메뉴의 아이템들을 가져오기
   */
  const currentMenuItems = useMemo<MenuItemData[]>(() => {
    if (openMenuIndex === null) return [];
    const breadcrumbIds = breadcrumbs.map((i) => i.id);
    const availableItems = getAvailableItemsAtLevel(
      breadcrumbIds,
      segments,
      openMenuIndex,
    );
    const basePath = breadcrumbs
      .slice(0, openMenuIndex)
      .map((b) => b.href.split('/').pop())
      .filter(Boolean)
      .join('/');
    return convertNavItemsToMenuItems(
      availableItems,
      t,
      basePath ? `/${basePath}` : '',
    );
  }, [openMenuIndex, segments, breadcrumbs, t]);

  return (
    <Box
      aria-label="BreadCrumbs"
      borderBottom={1}
      borderColor={COLORS.blueGrey[100]}
      px={2}
      py={1}
      display={'flex'}
      alignItems={'flex-start'}
      flexDirection={'column'}
    >
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'space-between'}
        width={'100%'}
      >
        <Breadcrumbs separator="/" aria-label="breadcrumb">
          {breadcrumbs.map((breadcrumb, index) => (
            <Box
              aria-label="Breadcrumb"
              key={index}
              ref={(el) => {
                breadcrumbRefs.current[index] = el as HTMLElement | null;
              }}
              display={'flex'}
              alignItems={'center'}
              p={0.5}
              gap={0.5}
              borderRadius={1}
              onClick={handleBreadcrumbClick(index)}
              sx={{
                cursor: 'pointer',
                backgroundColor:
                  openMenuIndex === index
                    ? COLORS.action.selected
                    : 'transparent',
                '&:hover': {
                  backgroundColor: COLORS.action.selected,
                },
              }}
            >
              <Typography
                lineHeight={1}
                fontSize={12}
                height="24px"
                alignContent={'center'}
                color="text.primary"
              >
                {t(breadcrumb.label, { defaultValue: breadcrumb.label })}
              </Typography>
              <ArrowDropDown
                sx={{
                  fontSize: 16,
                  height: '24px',
                  transform:
                    openMenuIndex === index ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease-in-out',
                }}
              />
            </Box>
          ))}
        </Breadcrumbs>

        {/* 드롭다운 메뉴 */}
        {openMenuIndex !== null && (
          <NestedDropdownMenu
            items={currentMenuItems}
            anchorEl={breadcrumbRefs.current[openMenuIndex]}
            open={openMenuIndex !== null}
            onClose={handleCloseMenu}
            onItemClick={handleMenuItemClick}
            id={`breadcrumb-menu-${openMenuIndex}`}
          />
        )}

        {headerNode}
      </Box>
      {titleNode}
    </Box>
  );
};

export default function KnowledgeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerNode = useHeaderStore((s) => s.headerNode);
  const titleNode = useTitleStore((s) => s.titleNode);

  return (
    <Box display={'flex'} flexDirection={'column'} height={'100%'}>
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
        <KnowledgeBreadcrumbs headerNode={headerNode} titleNode={titleNode} />
        <Box p={1.5} flex={1} minHeight={0}>
          {children}
        </Box>
      </Box>
      <Box id="knowledge-footer" />
    </Box>
  );
}
