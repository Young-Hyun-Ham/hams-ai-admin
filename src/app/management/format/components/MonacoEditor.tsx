'use client';

/* ============================ React ============================ */
import React, { useState, useRef } from 'react';

/* ============================ Monaco ============================ */
import Editor, { EditorProps, OnMount } from '@monaco-editor/react';

/* ============================ MUI ============================ */
import { Box, Typography } from '@mui/material';

/* ============================ Props ============================ */
interface MonacoEditorProps extends EditorProps {
  label?: string;
  required?: boolean;
  width?: string | number;
  height?: string | number;
  language: 'json' | 'html';
  size?: 'small' | 'medium';
  value?: string;
  onChange?: (value: string | undefined) => void;
  options?: any;
  autoFormat?: boolean;
  extraAction?: React.ReactNode;
  fontSize?: number;
}

/* ============================ Component ============================ */
/**
 * MonacoEditor
 * Reusable Monaco editor with label, validation state, and auto-format support.
 */
const MonacoEditor: React.FC<MonacoEditorProps> = ({
  size = 'medium',
  width = '100%',
  height = '100%',
  label,
  required,
  language,
  value,
  onChange,
  options,
  autoFormat = true,
  extraAction,
  fontSize = 14,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const editorRef = useRef<any>(null);
  const isFormattingRef = useRef(false);

  /* ============================ Editor Mount ============================ */
  const handleEditorDidMount: OnMount = (editor) => {
    editorRef.current = editor;

    editor.onDidFocusEditorWidget(() => setIsFocused(true));
    editor.onDidBlurEditorWidget(() => setIsFocused(false));

    if (!autoFormat) return;

    const formatAction = editor.getAction('editor.action.formatDocument');
    if (!formatAction) return;

    isFormattingRef.current = true;
    formatAction.run().finally(() => {
      isFormattingRef.current = false;
    });
  };

  /* ============================ Change Handler ============================ */
  const handleEditorChange = (value: string | undefined) => {
    if (isFormattingRef.current) return;
    onChange?.(value);
  };

  /* ============================ Render ============================ */
  return (
    <Box
      sx={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography
          variant="caption"
          color="text.primary"
          lineHeight={size === 'small' ? 1 : 1.3}
          fontWeight={size === 'small' ? 400 : 500}
          m="2px"
        >
          {label}
          {required && (
            <span style={{ marginLeft: '2px', color: '#D32F2F' }}>*</span>
          )}
        </Typography>
        {extraAction}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
          border: '1px solid',
          borderColor: isFocused ? 'primary.main' : 'rgba(0, 0, 0, 0.23)',
          borderRadius: '5px',
          overflow: 'hidden',
        }}
      >
        <Editor
          width="100%"
          height="100%"
          language={language}
          value={value}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: fontSize || 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            theme: 'vs',
            ...options,
          }}
          {...rest}
        />
      </Box>
    </Box>
  );
};

export default MonacoEditor;
