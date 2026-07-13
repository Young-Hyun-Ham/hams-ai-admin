import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, CircularProgress } from '@mui/material';
import { Node } from '@xyflow/react';
import dynamic from 'next/dynamic';

import styles from '../SideBar.module.css';
import { chunkService } from '@/lib/api/services/chunkService';
import { graphService } from '@/lib/api/services/graphService';
import { ChunkInfoRes } from '@/lib/types/chunk';

const PdfViewer = dynamic(() => import('@/components/common/PdfViewer'), {
  ssr: false,
  loading: () => (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      height="100%"
    >
      <CircularProgress size={32} />
    </Box>
  ),
});

interface SourceDocumentsTabProps {
  selectedNode: Node;
}

/**
 * "Source Documents" tab: auto-loads PDF viewer and chunk highlight
 * when the selected node has docuFilId and chnkId in its data.
 *
 * Flow:
 *   Node selected → check node.data.docu_fil_id & node.data.chnk_id
 *     → YES: call getDocViewerUrlByDocuFilId + getChunkInfoByChnkId in parallel
 *            → show PDF at chunk position with highlights
 *     → NO:  show empty state
 */
const SourceDocumentsTab = ({ selectedNode }: SourceDocumentsTabProps) => {
  const { t } = useTranslation();

  // Local state for document and chunk details
  const [docViewerUrl, setDocViewerUrl] = useState<string | null>(null);
  const [selectedChunk, setSelectedChunk] = useState<any>(null);
  const [docLoading, setDocLoading] = useState<boolean>(false);

  // ─── Auto-load doc & chunk when node changes ──────────────
  const nodeData = selectedNode.data || {};
  const docuFilId = nodeData.docu_fil_id as string | undefined;
  const chnkId = nodeData.chnk_id as string | undefined;

  useEffect(() => {
    let cancelled = false;

    const resetAndLoad = async () => {
      // Yield execution to make all subsequent setState calls asynchronous
      await Promise.resolve();
      if (cancelled) return;

      setDocViewerUrl(null);
      setSelectedChunk(null);

      if (!docuFilId || !chnkId) {
        // Node doesn't have document/chunk info
        setDocLoading(false);
        return;
      }

      setDocLoading(true);
      try {
        // Call both APIs in parallel
        const [docRes, chunkRes] = await Promise.all([
          chunkService.getDocViewerUrlByDocuFilId(docuFilId),
          graphService.getChunkBboxInfo(docuFilId, chnkId),
        ]);

        if (cancelled) return;

        // Set document viewer URL
        if (docRes?.access_url) {
          setDocViewerUrl(docRes.access_url);
        }

        // Set chunk info for highlight
        if (chunkRes) {
          const page = parseInt(chunkRes.page_nr, 10) || 1;
          const left = parseFloat(chunkRes.pos_lft_val) || 0;
          const top = parseFloat(chunkRes.pos_top_val) || 0;
          const right = parseFloat(chunkRes.pos_rgt_val) || 0;
          const bottom = parseFloat(chunkRes.pos_bttm_val) || 0;

          const bbox = {
            page,
            left,
            top,
            width: right - left,
            height: bottom - top,
          };

          setSelectedChunk({
            bboxes: [bbox],
          });
        }
      } catch (error) {
        console.error('Failed to load document/chunk info:', error);
        if (!cancelled) {
          setDocViewerUrl(null);
          setSelectedChunk(null);
        }
      } finally {
        if (!cancelled) {
          setDocLoading(false);
        }
      }
    };

    resetAndLoad();

    return () => {
      cancelled = true;
    };
  }, [docuFilId, chnkId]);

  // ─── Derived data ─────────────────────────────────────────
  const hasDocChunk = !!(docuFilId && chnkId);
  // const chunkInfo: ChunkInfoRes | null = selectedChunk?.chunkInfo || null;

  // ─── Render ───────────────────────────────────────────────

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
      }}
    >
      {/* Chunk Info Header */}
      {/* {chunkInfo && !docLoading && (
        <Box
          sx={{
            p: '10px 12px',
            borderBottom: '1px solid #e5e7eb',
            bgcolor: '#fafafe',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 600,
              color: '#94a3b8',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              mb: 0.5,
            }}
          >
            {t('Chunk Information')}
          </Typography>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: '#22223b',
              lineHeight: 1.4,
              mb: 0.5,
            }}
          >
            {chunkInfo.chnk_ti_cntn}
          </Typography>
          {chunkInfo.page_no && (
            <Typography
              variant="caption"
              sx={{
                color: '#6366f1',
                fontWeight: 700,
                fontSize: '9px',
                fontFamily: 'IBM Plex Mono',
                mr: 1,
              }}
            >
              {t('Page')} {chunkInfo.page_no}
            </Typography>
          )}
          {chunkInfo.chnk_txt_val && (
            <Typography
              variant="body2"
              sx={{
                fontSize: '11px',
                color: '#64748b',
                lineHeight: 1.4,
                mt: 0.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {chunkInfo.chnk_txt_val}
            </Typography>
          )}
        </Box>
      )} */}

      {/* PDF Viewer Segment */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          bgcolor: '#f0f2f7',
          position: 'relative',
        }}
      >
        {docLoading ? (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height="100%"
          >
            <CircularProgress size={32} />
          </Box>
        ) : docViewerUrl ? (
          <PdfViewer
            url={docViewerUrl}
            highlights={selectedChunk?.bboxes || []}
            minWidth={0}
          />
        ) : (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            height="100%"
            p={3}
            sx={{ textAlign: 'center' }}
          >
            <Typography variant="body2" color="text.secondary">
              {hasDocChunk
                ? t('Failed to load document. Please try again.')
                : t('This node has no linked document.')}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default SourceDocumentsTab;
