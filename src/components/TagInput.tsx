// @/components/TagInput.tsx
'use client';

import { useState, KeyboardEvent } from 'react';
import { Box, Chip, TextField } from '@mui/material';

type TagInputProps = {
  tags: string[];
  onTagsChange: (newTags: string[], dupleChk: boolean) => void;
  placeholder?: string;
};

const TagInput = ({ tags, onTagsChange, placeholder }: TagInputProps) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && inputValue.trim() !== '') {
      event.preventDefault();
      const newTag = inputValue.trim();
      if (tags.includes(newTag)) {
        onTagsChange([...tags, newTag], true);
      } else {
        onTagsChange([...tags, newTag], false);
      }
      setInputValue('');
    } else if (
      event.key === 'Backspace' &&
      inputValue === '' &&
      tags.length > 0
    ) {
      onTagsChange(tags.slice(0, -1), false);
    }
  };

  const removeTag = (tagToRemove: string) => {
    onTagsChange(
      tags.filter((tag) => tag !== tagToRemove),
      false,
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.5,
        p: '6px 10px',
        border: '1px solid',
        borderColor: 'grey.400',
        borderRadius: '4px',
        '&:hover': {
          borderColor: 'common.black',
        },
        '&.Mui-focused': {
          borderColor: 'primary.main',
          boxShadow: '0 0 0 1px #1976d2',
        },
      }}
      onClick={(e) => {
        (e.currentTarget.querySelector('input') as HTMLInputElement)?.focus();
      }}
    >
      {tags.map((tag) => (
        <Chip
          key={tag}
          label={tag}
          onDelete={() => removeTag(tag)}
          size="small"
        />
      ))}
      <TextField
        variant="standard"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={tags.length === 0 ? placeholder : ''}
        sx={{
          flexGrow: 1,
          minWidth: '150px',
        }}
        InputProps={{
          disableUnderline: true,
        }}
      />
    </Box>
  );
};

export default TagInput;
