'use client';

import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';

type Resolver = (proceed: boolean) => void;

export function useUnsavedGuard(getHasUnsaved: () => boolean) {
  const [open, setOpen] = React.useState(false);
  const resolverRef = React.useRef<Resolver | null>(null);

  const confirmUnsaved = React.useCallback(async () => {
    if (!getHasUnsaved()) return true;
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, [getHasUnsaved]);

  const handleContinue = React.useCallback(() => {
    setOpen(false);
    resolverRef.current?.(true);
    resolverRef.current = null;
  }, []);

  const handleSaveFirst = React.useCallback(() => {
    setOpen(false);
    resolverRef.current?.(false);
    resolverRef.current = null;
  }, []);

  const UnsavedDialog = React.useCallback(
    () => (
      <Dialog
        open={open}
        onClose={handleSaveFirst}
        aria-labelledby="unsaved-title"
      >
        <DialogTitle id="unsaved-title">Unsaved changes</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes. Do you want to continue without saving?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleSaveFirst} variant="outlined">
            Save first
          </Button>
          <Button onClick={handleContinue} variant="contained" color="error">
            Continue without saving
          </Button>
        </DialogActions>
      </Dialog>
    ),
    [open, handleContinue, handleSaveFirst],
  );

  return { confirmUnsaved, UnsavedDialog };
}
