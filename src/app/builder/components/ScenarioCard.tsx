import {
  Box,
  Card,
  CardContent,
  IconButton,
  Typography,
  Popover,
  MenuItem,
  ListItemText,
} from '@mui/material';
import { CheckCircle, MoreVert } from '@mui/icons-material';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

import { Scenario } from '../types/types';

import { COLORS } from '@/lib/theme';
import { Chip } from '@/components/common/Chip';

export function ScenarioCard({
  scenario,
  selected = false,
  showProgressId = true,
  onSelect,
  onEdit,
  onDelete,
  onMove,
  onClone,
  disableClick = false,
  disableActions = false,
  versionChips,
}: {
  scenario: Scenario;
  selected?: boolean;
  showProgressId?: boolean;
  onSelect?: (scenario: Scenario) => void;
  onEdit?: (scenario: Scenario) => void;
  onDelete?: (scenario: Scenario) => void;
  onMove?: (scenario: Scenario) => void;
  onClone?: (scenario: Scenario) => void;
  disableClick?: boolean;
  disableActions?: boolean;
  versionChips?: Array<{
    key: string;
    label: string;
    active?: boolean;
  }>;
}) {
  const { t } = useTranslation();
  const router = useRouter();

  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const isMenuOpen = Boolean(menuAnchorEl);
  const openMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget as HTMLElement);
  };
  const closeMenu = () => setMenuAnchorEl(null);

  // 마지막 버전
  const lastVersionChip =
    versionChips && versionChips.length > 0
      ? versionChips[versionChips.length - 1]
      : undefined;
  // 배포 버전
  const activeVersionChip = versionChips?.find((chip) => chip.active);
  return (
    <Card
      key={scenario.id}
      sx={{
        border: 1,
        borderColor: selected ? COLORS.primary.main : COLORS.blueGrey[100],
        borderRadius: 2,
        minWidth: 0,
        width: '100%',
        cursor: disableClick ? 'grab' : 'pointer',
        height: '100%',
      }}
      elevation={2}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(scenario);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        // console.log('떠블클릭 : >', scenario);
        onMove?.(scenario);
      }}
    >
      <CardContent
        sx={{
          '&.MuiCardContent-root': {
            p: 1.5,
            height: '100%',
            boxSizing: 'border-box',
          },
        }}
      >
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          sx={{ minWidth: 0 }}
        >
          {versionChips && versionChips.length > 0 ? (
            <Box
              display="flex"
              gap={0.5}
              flexWrap="wrap"
              sx={{ flex: 1, minWidth: 0 }}
            >
              {activeVersionChip ? (
                <Chip
                  key={`active-${activeVersionChip.key}`}
                  backgroundColor={COLORS.blueGrey[100]}
                  label={activeVersionChip.label}
                  sx={{
                    backgroundColor: '#1ba51fff',
                    color: '#FFFFFF',
                  }}
                />
              ) : null}

              {lastVersionChip &&
              lastVersionChip.key !== activeVersionChip?.key ? (
                <Chip
                  key={`last-${lastVersionChip.key}`}
                  backgroundColor={COLORS.blueGrey[100]}
                  label={lastVersionChip.label}
                  sx={{
                    backgroundColor: COLORS.blueGrey[100],
                    color: COLORS.text.primary,
                  }}
                />
              ) : null}
            </Box>
          ) : (
            <Box
              display="flex"
              gap={0.5}
              flexWrap="wrap"
              sx={{ flex: 1, minWidth: 0 }}
            >
              {scenario.depn_ver_id && scenario.ltst_ver_id && (
                <>
                  <Chip
                    key={`active-${scenario.id}`}
                    backgroundColor={COLORS.blueGrey[100]}
                    label={scenario.depn_ver_id}
                    sx={{
                      backgroundColor: '#1ba51fff',
                      color: '#FFFFFF',
                    }}
                  />
                  <Chip
                    key={`last-${scenario.id}`}
                    backgroundColor={COLORS.blueGrey[100]}
                    label={scenario.ltst_ver_id}
                    sx={{
                      backgroundColor: COLORS.blueGrey[100],
                      color: COLORS.text.primary,
                    }}
                  />
                </>
              )}
            </Box>
          )}
          {/* ... */}
          <IconButton
            aria-label="More Options"
            sx={{
              p: 0.5,
              flexShrink: 0,
            }}
            disabled={disableActions}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={disableActions ? undefined : openMenu}
          >
            <MoreVert sx={{ fontSize: '16px' }} />
          </IconButton>
          <Popover
            open={isMenuOpen}
            anchorEl={menuAnchorEl}
            onClose={closeMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                elevation: 1,
                sx: {
                  border: '1px solid',
                  borderColor: COLORS.blueGrey[100],
                  borderRadius: 2,
                  bgcolor: COLORS.common.white,
                  overflow: 'visible',
                },
              },
            }}
          >
            <MenuItem
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
                onClone?.(scenario);
              }}
              sx={{
                '&.MuiMenuItem-root': {
                  borderRadius: 2,
                },
              }}
            >
              <ListItemText
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: 12,
                    lineHeight: '16px',
                  },
                }}
              >
                {t('Clone')}
              </ListItemText>
            </MenuItem>
            <MenuItem
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
                onEdit?.(scenario);
              }}
              sx={{
                '&.MuiMenuItem-root': {
                  borderRadius: 2,
                },
              }}
            >
              <ListItemText
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: 12,
                    lineHeight: '16px',
                  },
                }}
              >
                {t('Edit')}
              </ListItemText>
            </MenuItem>
            <MenuItem
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
                onDelete?.(scenario);
              }}
              sx={{
                '&.MuiMenuItem-root': {
                  borderRadius: 2,
                },
              }}
            >
              <ListItemText
                sx={{
                  '& .MuiListItemText-primary': {
                    fontSize: 12,
                    lineHeight: '16px',
                  },
                }}
              >
                {t('Delete')}
              </ListItemText>
            </MenuItem>
          </Popover>
        </Box>
        <Typography
          mt="10px"
          fontSize={14}
          fontWeight={400}
          lineHeight={1.2}
          sx={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          {scenario.name ?? ''}
        </Typography>
      </CardContent>
    </Card>
  );
}
