import {
  Box,
  Card as MuiCard,
  CardContent,
  IconButton,
  Typography,
  Popover,
  MenuItem,
  ListItemText,
  CardProps,
} from '@mui/material';
import { AddCircle } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { CheckCircle, MoreVert } from '@mui/icons-material';
import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { COLORS } from '@/lib/theme';
import { ChunkProps as ChunkPropsUI } from '@/lib/types/chunkImage';
// [인수인계 메모]
// - 역할: 단일 Chunk 카드 UI(상태칩/제목/진행ID/액션)
// - API 연동 시 onDelete, onSelect는 상위에서 서버 호출 후 상태를 동기화하세요.
// - 선택/삭제/드래그 상태에서 이벤트 버블링 제어 주의.
// - 접근성: 버튼에 적절한 aria-label 적용(이미 반영), 카드 선택 시 키보드 접근 고려.
import { Chip } from '@/components/common/Chip';
import { MODULE_STATUS_CHIP_COLOR } from '@/lib/constants/module-status';
import { ChunkProps as ChunkPropsDocs } from '@/lib/types/chunk';

interface BaseChunkCardProps {
  selected?: boolean;
  showProgressId?: boolean;
  disableClick?: boolean;
  disableActions?: boolean;
  setMenuOpen?: (name: boolean) => void;
  type: 'edit' | 'embed' | 'new';
}

interface ChunkCardProps<T> extends BaseChunkCardProps {
  chunk: T;
  onSelect?: (chunk: T) => void;
  onDelete?: (chunk: T) => void;
}

interface StyledCardProps
  extends
    CardProps,
    Pick<BaseChunkCardProps, 'selected' | 'disableClick' | 'type'> {}

const Card = styled(MuiCard, {
  shouldForwardProp: (prop) => prop !== 'disableClick',
})<StyledCardProps>(({ selected, disableClick, type }) => ({
  boxSizing: 'border-box',
  borderStyle: type == 'new' ? 'dashed' : 'solid',
  borderWidth: `${type == 'new' ? 2 : 1}px`,
  borderColor:
    type == 'new'
      ? COLORS.blueGrey[100]
      : selected
        ? COLORS.primary.main
        : COLORS.blueGrey[100],
  borderRadius: 'calc(2 * var(--mui-shape-borderRadius));',
  minWidth: '184px',
  minHeight: '84px',
  width: '100%',
  cursor: disableClick ? 'grab' : 'pointer',
}));

const getCardContentStyle = (type: string) => {
  const customStyleLastChild = {
    '&.MuiCardContent-root:last-child': {
      paddingBottom: '12px',
    },
  };
  const height = '100%';

  if (type == 'new') {
    return {
      '&.MuiCardContent-root': {
        height,
        display: 'flex',
        justifyContent: 'center',
      },
      ...customStyleLastChild,
    };
  }

  return {
    '&.MuiCardContent-root': { p: 1.5 },
    height,
    ...customStyleLastChild,
  };
};

const CenterBox = styled(Box)({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '4px',
});

function NewChunk() {
  const { t } = useTranslation();

  return (
    <CenterBox>
      <AddCircle sx={{ color: 'primary.main' }} />
      <Typography variant="subtitle3" color="primary.main">
        {t('New Chunk')}
      </Typography>
    </CenterBox>
  );
}

const ChunkCardHeader = memo(function ChunkCardHeader<
  T extends ChunkPropsUI | ChunkPropsDocs,
>({
  chunk,
  type,
  setMenuOpen,
  onSelect,
  onDelete,
  ...props
}: ChunkCardProps<T>) {
  const ChunkCardEmbedIcon = styled(CheckCircle)({
    fontSize: '20px',
    color: props.selected ? COLORS.primary.main : COLORS.blueGrey[300],
  });

  return (
    <Box display={'flex'} justifyContent={'space-between'} height={20}>
      <Chip
        label={chunk.statusName}
        backgroundColor={MODULE_STATUS_CHIP_COLOR[chunk.status]}
        variant="card"
      />
      <Box display={'flex'} alignItems={'center'} gap={0.5}>
        <Typography variant="subtitle3" color={COLORS.blueGrey[300]}>
          {chunk.$name == 'PROPS_UI' ? chunk.pgm_tcd : ''}
        </Typography>
        {type == 'edit' ? (
          <ChunkCardEditIcon
            chunk={chunk}
            onSelect={onSelect as (c: ChunkPropsUI | ChunkPropsDocs) => void}
            onDelete={onDelete as (c: ChunkPropsUI | ChunkPropsDocs) => void}
            setMenuOpen={setMenuOpen}
            {...props}
          />
        ) : (
          <ChunkCardEmbedIcon />
        )}
      </Box>
    </Box>
  );
});

function ChunkCardTitle<T extends ChunkPropsUI | ChunkPropsDocs>({
  chunk,
  showProgressId = true,
}: Omit<ChunkCardProps<T>, 'type'> & {
  type?: string;
}) {
  return (
    <>
      <Typography sx={{ mt: '8px', display: 'block' }} variant="subtitle3">
        {chunk.title}
      </Typography>
      {showProgressId && (
        <Typography variant="subtitle3" color={COLORS.blueGrey[300]}>
          {chunk.$name == 'PROPS_DOCS' ? chunk.progressId : ''}
        </Typography>
      )}
    </>
  );
}

const ChunkCardEditIcon = memo(function ChunkCardEditIcon<
  T extends ChunkPropsUI | ChunkPropsDocs,
>({
  chunk,
  onDelete,
  disableActions = false,
  setMenuOpen,
}: Omit<ChunkCardProps<T>, 'type'> & {
  type?: string;
}) {
  const { t } = useTranslation();
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const isMenuOpen = Boolean(menuAnchorEl);
  const openMenu = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget as HTMLElement);
  };
  const closeMenu = () => setMenuAnchorEl(null);

  useEffect(() => {
    setMenuOpen?.(isMenuOpen);
  }, [menuAnchorEl]);

  return (
    <>
      <IconButton
        aria-label="More Options"
        sx={{ p: 0.5 }}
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
            onDelete?.(chunk);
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
    </>
  );
});

export function ChunkCard<T extends ChunkPropsUI | ChunkPropsDocs>({
  chunk,
  selected = false,
  onSelect,
  onDelete,
  disableClick = false,
  showProgressId = true,
  type = 'edit',
  ...props
}: ChunkCardProps<T>) {
  const [isMenuOpen, setMenuOpen] = useState(false);

  const handleSetMenuOpen = useCallback((val: boolean) => {
    setMenuOpen(val);
  }, []);

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (type == 'edit' && (disableClick || isMenuOpen)) {
      e.stopPropagation();
      return;
    }
    onSelect?.(chunk);
  };

  return (
    <Card
      type={type}
      selected={selected}
      disableClick={disableClick}
      elevation={selected ? 2 : 0}
      onClick={(e) => {
        handleCardClick(e);
      }}
    >
      <CardContent sx={getCardContentStyle(type)}>
        {type == 'new' ? (
          <NewChunk />
        ) : (
          <>
            <ChunkCardHeader
              chunk={chunk as T}
              onDelete={onDelete as (c: ChunkPropsUI | ChunkPropsDocs) => void}
              type={type}
              selected={selected}
              setMenuOpen={handleSetMenuOpen}
              {...props}
            />
            <ChunkCardTitle chunk={chunk} showProgressId={showProgressId} />
          </>
        )}
      </CardContent>
    </Card>
  );
}
