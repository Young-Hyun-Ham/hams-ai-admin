'use client';

import { Box, Paper, InputBase, IconButton, Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardEvent } from 'react';

import SendIcon from '@/assets/icon-send.svg';
import { COLORS } from '@/lib/theme';
import { useTranslation } from 'react-i18next';
import { useStreamStore } from './store';
import { useChatStream } from './hooks/useChatStream';

type ChatInputProps = {
  onSubmit?: (message: string) => void;
};

type FormValues = {
  message: string;
};

export default function ChatInput({ onSubmit }: ChatInputProps) {
  const { control, handleSubmit, reset, watch } = useForm<FormValues>({
    defaultValues: { message: '' },
  });
  const { t } = useTranslation();
  const isAwaitingResponse = useStreamStore((s) => s.isAwaitingResponse);
  const { sendMessage } = useChatStream();

  const messageValue = watch('message');

  const onLocalSubmit = async (values: FormValues) => {
    const trimmed = values.message?.trim();
    if (!trimmed) return;
    if (isAwaitingResponse) return;

    // Fire-and-forget: hook handles all streaming logic
    sendMessage(trimmed);

    // Optional external handler
    onSubmit?.(trimmed);
    reset();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSubmit(onLocalSubmit)(e);
    }
  };

  return (
    <Box
      aria-label="chat-input-container"
      display="flex"
      gap={1}
      p={2}
      alignItems="flex-end"
      component="form"
      onSubmit={handleSubmit(onLocalSubmit)}
    >
      <Paper
        aria-label="chat-input-box"
        elevation={2}
        sx={{
          display: 'flex',
          flex: 1,
          p: 1,
          borderRadius: 6,
          gap: 1.5,
          '&:hover': {
            outline: '1px solid',
            outlineColor: COLORS.text.primary,
            border: 'none',
          },
          '&:focus-within': {
            outline: '2px solid',
            outlineColor: COLORS.primary.main,
            border: 'none',
          },
        }}
      >
        <IconButton
          sx={{
            width: 32,
            height: 32,
            border: '1px solid #0000003b',
          }}
          aria-label="add-attachment"
          title={t('Add attachment')}
        >
          <Add sx={{ fontSize: 20 }} />
        </IconButton>
        <Controller
          name="message"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <InputBase
              {...field}
              fullWidth
              multiline
              minRows={1}
              placeholder={t('Please enter your question..')}
              inputProps={{
                'aria-label': 'chat-message-input',
                enterKeyHint: 'send',
              }}
              onKeyDown={handleKeyDown}
            />
          )}
        />
      </Paper>
      <Button
        startIcon={<SendIcon />}
        variant="contained"
        sx={{
          borderRadius: '96px',
          px: 3,
          py: 1.5,
          height: '48px',
        }}
        type="submit"
        disabled={!messageValue?.trim() || isAwaitingResponse}
        aria-label="submit-message"
      >
        {t('SUBMIT')}
      </Button>
    </Box>
  );
}
