import React, { useMemo } from 'react';
import { Box, Typography, TextField } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface MasterPromptEditorProps {
  globalPrompt: string;
  onPromptChange: (val: string) => void;
}

export default function MasterPromptEditor({
  globalPrompt,
  onPromptChange,
}: MasterPromptEditorProps) {
  const charCount = useMemo(() => globalPrompt.length, [globalPrompt]);
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1,
        }}
      >
        <Typography
          component="label"
          sx={{
            display: 'block',
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#334155',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          [{t('MASTER TABLE')}] {t('Global Prompt Instructions')}(
          {t('MASTER_PROMPT_DATA.GLOBAL_PROMPT')})
        </Typography>
        <Typography
          variant="caption"
          sx={{
            fontSize: '10px',
            color: '#94a3b8',
            fontFamily: 'monospace',
          }}
        >
          {t('Character count')}: {charCount} {t('characters')}
        </Typography>
      </Box>
      <TextField
        fullWidth
        multiline
        rows={2}
        value={globalPrompt}
        onChange={(e) => onPromptChange(e.target.value)}
        placeholder="LLM이 지식그래프 노드 간의 논리적 결합 및 포함관계를 수립할 때 참고할 표준 마스터 지침을 작성하세요..."
        variant="outlined"
        sx={{
          flex: 1,
          '& .MuiInputBase-input': {
            height: '100% !important',
          },
          '& .MuiOutlinedInput-root': {
            flex: 1,
            backgroundColor: '#f8fafc',
            fontSize: '0.75rem',
            fontWeight: 500,
            borderRadius: 2,
            transition: 'all 0.2s',
            '& fieldset': {
              borderColor: '#cbd5e1',
            },
            '&:hover fieldset': {
              borderColor: '#94a3b8',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#2563eb',
              borderWidth: '1px',
            },
            '&.Mui-focused': {
              backgroundColor: '#ffffff',
            },
          },
        }}
      />
    </Box>
  );
}
