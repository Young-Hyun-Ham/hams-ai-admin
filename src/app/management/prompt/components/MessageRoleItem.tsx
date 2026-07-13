'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Box, Stack, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

import ExpandableTextDialog from './ExpandableTextDialog';

import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import { Option } from '@/lib/types/commonCode';

interface MessageRoleItemProps {
  role: string;
  content: string;
  roleOptions?: Option[];
  onRoleChange: (newRole: string) => void;
  onContentChange: (newContent: string) => void;
  onDelete: () => void;
}

const MessageRoleItem: React.FC<MessageRoleItemProps> = React.memo(
  ({ role, content, roleOptions, onRoleChange, onContentChange, onDelete }) => {
    const { t } = useTranslation();
    const [localContent, setLocalContent] = useState(content);

    // Sync from parent when content changes externally (e.g. API populate)
    useEffect(() => {
      setLocalContent(content);
    }, [content]);

    const handleExpandChange = useCallback(
      (newContent: string) => {
        setLocalContent(newContent);
        onContentChange(newContent);
      },
      [onContentChange],
    );

    return (
      <Box>
        <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
          <SelectWithLabel
            label={''}
            size="small"
            sx={{ minWidth: 120 }}
            options={
              roleOptions && roleOptions.length > 0
                ? roleOptions
                : [
                    { label: t('SYSTEM'), value: 'SYSTEM' },
                    { label: t('ASSISTANT'), value: 'ASSISTANT' },
                    { label: t('DEVELOPER'), value: 'DEVELOPER' },
                    { label: t('USER'), value: 'USER' },
                  ]
            }
            value={role}
            onChange={(e: any) => onRoleChange(e.target.value)}
          />
          <Box flex={1} />
          <ExpandableTextDialog
            title={t(`${role} Content`)}
            value={localContent}
            onChange={handleExpandChange}
            placeholder={t(`Please Input ${role} Prompt Content`)}
          />
          <IconButton size="small" onClick={onDelete}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
        <InputWithLabel
          noLabel
          multiline
          rows={5}
          placeholder={t(`Please Input ${role} Prompt Content`)}
          fullWidth
          size="medium"
          value={localContent}
          onChange={(e: any) => setLocalContent(e.target.value)}
          onBlur={() => onContentChange(localContent)}
        />
      </Box>
    );
  },
);

MessageRoleItem.displayName = 'MessageRoleItem';

export default MessageRoleItem;
