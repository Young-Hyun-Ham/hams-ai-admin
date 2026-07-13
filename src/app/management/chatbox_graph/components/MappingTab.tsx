'use client';

import React, { useState } from 'react';
import { Box, Typography, Paper, Button, Divider, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useChatboxStore } from '../store/useChatboxStore';
import { COLORS } from '@/lib/theme';
import useAlert from '@/lib/hooks/useAlert';
import InputWithLabel from '@/components/common/Input';

export default function MappingTab() {
  const { t } = useTranslation();
  const mappings = useChatboxStore((s) => s.mappings);
  const addMapping = useChatboxStore((s) => s.addMapping);
  const { showSnackbar, showConfirm } = useAlert();

  const [searchChunk, setSearchChunk] = useState('');
  const [correctionDetail, setCorrectionDetail] = useState('');

  const handleSaveMapping = () => {
    if (!correctionDetail.trim()) {
      showSnackbar('warning', t('Please enter the logic revision content.'));
      return;
    }
    const targetTitle = searchChunk.trim() || t('Retrieved Business Chunk');
    addMapping({
      title: correctionDetail,
      target: targetTitle,
    });
    showSnackbar('success', t('Logic mapping has been saved.'));
    setSearchChunk('');
    setCorrectionDetail('');
  };

  const handleCancel = async () => {
    if (searchChunk.trim() || correctionDetail.trim()) {
      const confirm = await showConfirm(
        t('Cancel Editing'),
        t('Are you sure you want to cancel? Unsaved changes will be lost.'),
      );
      if (!confirm) return;
    }
    setSearchChunk('');
    setCorrectionDetail('');
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap={3}
      height="100%"
      sx={{ overflowY: 'auto', p: 1 }}
    >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: `1px solid ${COLORS.primary.states.outlineBorder}`,
          borderRadius: '12px',
          bgcolor: COLORS.common.white,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
        }}
      >
        <Typography
          variant="h6"
          fontSize={15}
          fontWeight="bold"
          color="text.primary"
        >
          {t('Business Logic Mapping & Revision Suggestion')}
        </Typography>
        <Typography fontSize={11} color="text.secondary" mt={0.5} mb={3}>
          {t(
            'If the AI search result is inaccurate or the business logic has changed, map it directly.',
          )}
        </Typography>

        <Stack spacing={2.5}>
          {/* Target Concept */}
          <Box
            p={2}
            bgcolor={COLORS.primary.states.selected}
            borderRadius="8px"
            border={`1px solid ${COLORS.primary.states.outlineBorder}`}
          >
            <Typography
              fontSize={10}
              fontWeight="bold"
              color={COLORS.primary.main}
              sx={{
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                mb: 0.5,
              }}
            >
              {t('Active Target Concept')}
            </Typography>
            <Typography fontSize={13} fontWeight="bold" color="text.primary">
              {t('Busan New Port THC Settlement -> AP Auto-Generation Rule')}
            </Typography>
          </Box>

          {/* Search Chunk */}
          <Box>
            <Typography
              fontSize={11}
              fontWeight="bold"
              color="text.secondary"
              mb={0.5}
            >
              {t('Search Business Chunk')}
            </Typography>
            <Stack direction="row" spacing={1}>
              <InputWithLabel
                noLabel
                fullWidth
                placeholder={t('Document ID, Chunk ID, or Keyword...')}
                value={searchChunk}
                onChange={(e) => setSearchChunk(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderRadius: '8px',
                  },
                }}
              />
              <Button
                variant="contained"
                onClick={handleSaveMapping} // In this simulation we trigger action
                sx={{
                  bgcolor: COLORS.primary.main,
                  '&:hover': { bgcolor: COLORS.primary.dark },
                  height: '36px',
                  px: 3,
                  fontWeight: 'bold',
                  borderRadius: '8px',
                  textTransform: 'none',
                }}
              >
                {t('Search')}
              </Button>
            </Stack>
          </Box>

          {/* Correction Details */}
          <InputWithLabel
            label={t('Logic Revision & Detailed Description')}
            fullWidth
            multiline
            rows={4}
            placeholder={t(
              'Define how this chunk connects to the corresponding business logic...',
            )}
            value={correctionDetail}
            onChange={(e) => setCorrectionDetail(e.target.value)}
          />

          <Divider />

          {/* Action Buttons */}
          <Box display="flex" justifyContent="flex-end" gap={1.5}>
            <Button
              variant="text"
              onClick={handleCancel}
              sx={{
                color: 'text.secondary',
                fontSize: '13px',
                fontWeight: 'bold',
                textTransform: 'none',
              }}
            >
              {t('Cancel')}
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveMapping}
              sx={{
                bgcolor: COLORS.blueGrey[900],
                '&:hover': { bgcolor: COLORS.blueGrey[700] },
                fontSize: '13px',
                fontWeight: 'bold',
                height: '36px',
                px: 3,
                borderRadius: '8px',
                textTransform: 'none',
              }}
            >
              {t('Save Logic Mapping')}
            </Button>
          </Box>
        </Stack>

        {/* Recently Modified List */}
        <Box mt={4}>
          <Typography
            fontSize={10}
            fontWeight="bold"
            color="text.secondary"
            sx={{
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              mb: 1.5,
            }}
          >
            {t('Recent Logic Mapping History')}
          </Typography>
          <Stack spacing={1}>
            {mappings.map((mapping) => (
              <Box
                key={mapping.id}
                p={1.5}
                bgcolor={COLORS.grey[50]}
                border={`1px solid ${COLORS.grey[200]}`}
                borderRadius="8px"
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography
                    fontSize={12}
                    fontWeight="bold"
                    color="text.primary"
                  >
                    {t(mapping.title)}
                  </Typography>
                  <Typography fontSize={11} color="text.secondary">
                    →
                  </Typography>
                  <Typography
                    fontSize={12}
                    color={COLORS.primary.main}
                    fontWeight="bold"
                  >
                    {t(mapping.target)}
                  </Typography>
                </Box>
                <Typography fontSize={10} color="text.secondary">
                  {mapping.date}
                </Typography>
              </Box>
            ))}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
