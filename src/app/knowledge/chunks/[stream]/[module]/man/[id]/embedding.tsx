import {
  Box,
  Button,
  Portal,
  Typography,
  Checkbox,
  FormControlLabel,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  useMemo,
  useState,
  useCallback,
  Dispatch,
  SetStateAction,
} from 'react';
import { UploadFile } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import { ChunkCard } from '@/app/knowledge/chunks/[stream]/[module]/components/ChunkCard';
import { COLORS } from '@/lib/theme';
import { ChunkEmbedReq, ChunkProps } from '@/lib/types/chunk';
import { useModuleStore } from '@/app/knowledge/chunks/utils/moduleStore';
import { chunkService } from '@/lib/api/services/chunkService';
import useAlert from '@/lib/hooks/useAlert';
import FooterArea from '@/components/common/FooterArea';

type ModuleEmbedProps = {
  idParam: string | undefined;
  streamParam: string | undefined;
  moduleParam: string | undefined;
  setLoading: (loading: boolean) => void;
  loadChunkForEmbed: () => void;
};

export default function ModuleChunkEmbedding({
  idParam,
  streamParam,
  moduleParam,
  setLoading,
  loadChunkForEmbed,
}: ModuleEmbedProps) {
  const { t } = useTranslation();
  const chunks = useModuleStore((s) => s.chunks);
  const selectedRow = useModuleStore((s) => s.selectedRow);
  const showProgressId = useMemo(() => {
    const name = selectedRow?.docu_fil_nm ?? '';
    return name.toLowerCase().endsWith('.png');
  }, [selectedRow]);
  const { showSnackbar } = useAlert();
  const [selectedChunks, setSelectedChunks] = useState<ChunkProps[]>([]);

  const toggleSelect = useCallback((chunk: ChunkProps) => {
    setSelectedChunks((prev) =>
      prev.some((c) => c.progressId === chunk.progressId)
        ? prev.filter((c) => c.progressId !== chunk.progressId)
        : [...prev, chunk],
    );
  }, []);

  const handleCheckAll = useCallback(
    (event: React.SyntheticEvent<Element, Event>, checked: boolean) => {
      if (checked) {
        setSelectedChunks(chunks);
      } else {
        setSelectedChunks([]);
      }
    },
    [chunks],
  );

  const handleEmbedding = useCallback(async () => {
    if (idParam && streamParam && moduleParam) {
      try {
        setLoading(true);
        const toUpdate = selectedChunks;
        const requestBody: ChunkEmbedReq[] = toUpdate.map((embed_chunk) => ({
          ten_id: '1000',
          stg_id: 'DEV',
          docu_fil_id: idParam,
          elem_id: embed_chunk.elementId,
          chnk_id: embed_chunk.progressId,
          strm_cd: streamParam,
          mod_cd: moduleParam,
          chnk_ord_nr: embed_chunk.order,
          chnk_ti_cntn: embed_chunk.title,
          chnk_txt_val: embed_chunk.content,
          chnk_sts_cd: embed_chunk.status,
          cre_usr_id: 'ADM',
          upd_usr_id: 'ADM',
          sec_ofc_id: 'ADM',
        }));

        const res = await chunkService.embedingChunkCard(requestBody);
        const message = res.message;
        showSnackbar('success', t(message));
        loadChunkForEmbed();
        setSelectedChunks([]);
      } catch (err) {
        showSnackbar('error', t('Cannot Embedding'));
        setLoading(false);
        console.error('Failed to save:', err);
      } finally {
        setLoading(false);
      }
    }
  }, [selectedChunks, showSnackbar]);

  const allSelected =
    selectedChunks.length === chunks.length && chunks.length > 0;

  return (
    <>
      <Box
        display="flex"
        flexDirection="column"
        p={2}
        flex={1}
        gap={1.5}
        overflow="auto"
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography>{t('List of Chunks Requiring Embedding')}</Typography>
          <FormControlLabel
            control={
              <Checkbox checked={allSelected} onChange={handleCheckAll} />
            }
            label="All Select"
          />
        </Box>

        {chunks.length > 0 ? (
          <Box
            display={'grid'}
            gridTemplateColumns={'repeat(auto-fill, minmax(252px, 1fr))'}
            gap={1.5}
          >
            {chunks.map((chunk: ChunkProps) => (
              <ChunkCard
                key={chunk.progressId}
                chunk={chunk}
                selected={selectedChunks.includes(chunk)}
                onSelect={toggleSelect}
                showProgressId={showProgressId}
                type={'embed'}
              />
            ))}
          </Box>
        ) : (
          <Box
            display={'flex'}
            flexDirection={'column'}
            alignItems={'center'}
            justifyContent={'center'}
            gap={2}
            flex={1}
            height={'100%'}
            color={COLORS.blueGrey[100]}
          >
            <UploadFile sx={{ fontSize: 40 }} />
            <Typography fontSize={14} fontWeight={500}>
              {t('No chunks need embedding')}
            </Typography>
          </Box>
        )}
      </Box>
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          disabled={selectedChunks.length === 0}
          onClick={handleEmbedding}
        >
          {t('Embedding')}
        </Button>
      </FooterArea>
    </>
  );
}
