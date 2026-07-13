'use client';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';

import ProgramTable from './components/ProgramTable';

import { AdminProgram } from '@/lib/types/program';
import {
  getPrograms,
  savePrograms,
} from '@/lib/api/services/adminProgramService';
import { AdminProgramParam } from '@/lib/types/menu';

interface ProgramState extends AdminProgram {
  isNew?: boolean;
  isChanged?: boolean;
}

const ProgramsPage = () => {
  const [programs, setPrograms] = useState<ProgramState[]>([]);
  const [initialPrograms, setInitialPrograms] = useState<ProgramState[]>([]);
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [queryProgramParams, setQueryProgramParams] =
    useState<AdminProgramParam>({
      searchTxt: '',
      page: 1,
    });
  const [loadingProgram, setLoadingProgram] = useState<boolean>(true);
  const [totalPage, setTotalPage] = useState<number>(0);

  const fetchPrograms = useCallback(async () => {
    try {
      setLoadingProgram(true);
      const requestParams = {
        skip: (queryProgramParams.page - 1) * 10,
        limit: 10,
        query:
          queryProgramParams.searchTxt == ''
            ? undefined
            : queryProgramParams.searchTxt,
      };
      const data = await getPrograms(requestParams);

      setPrograms(
        data.items.map((p: AdminProgram) => ({
          ...p,
          pup_yn: p.pup_yn,
          use_yn: p.use_yn,
          isNew: false,
          isChanged: false,
        })),
      );
      setInitialPrograms(
        data.items.map((p: AdminProgram) => ({
          ...p,
          isNew: false,
          isChanged: false,
        })),
      );
      setTotalPage(Math.ceil(data.total / 10));
    } catch (error) {
      console.error('Failed to fetch programs:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch programs.',
        severity: 'error',
      });
    } finally {
      setLoadingProgram(false);
    }
  }, [queryProgramParams]);

  useEffect(() => {
    fetchPrograms();
  }, [queryProgramParams]);

  const handleAddProgram = () => {
    const newId = `new-${Date.now()}`;
    const newProgram: ProgramState = {
      pgm_id: newId,
      pgm_nm: '',
      pgm_des: '',
      pgm_link: '',
      pup_yn: 'N',
      use_yn: 'Y',
      isNew: true,
      isChanged: false,
    };
    setPrograms((prev: ProgramState[]) => [newProgram, ...prev]);
  };

  const handleDeleteConfirmation = () => {
    if (selectedPrograms.length === 0) {
      alert('Please Select Program!');
      return;
    }
    setDialogOpen(true);
  };

  const handleDeletePrograms = () => {
    setPrograms((prev: ProgramState[]) =>
      prev.filter((p) => !selectedPrograms.includes(p.pgm_id)),
    );
    setSelectedPrograms([]);
    setDialogOpen(false);
  };

  const handleSavePrograms = async () => {
    const deletedIds = initialPrograms
      .filter(
        (initialMenu: ProgramState) =>
          !programs.some(
            (currentProgram: ProgramState) =>
              currentProgram.pgm_id === initialMenu.pgm_id,
          ),
      )
      .map((program: ProgramState) => program.pgm_id);
    const createList = programs
      .filter((p: ProgramState) => p.isNew)
      .map((p) => {
        const { isNew, isChanged, ...program } = p;
        return program;
      });

    const updateList = programs
      .filter((p: ProgramState) => !p.isNew && p.isChanged)
      .map((p) => {
        const { isNew, isChanged, ...program } = p;
        return program;
      });

    const batch = {
      create: createList,
      update: updateList,
      delete_ids: deletedIds,
    };

    if (
      batch.create.length === 0 &&
      batch.update.length === 0 &&
      batch.delete_ids.length === 0
    ) {
      setSnackbar({
        open: true,
        message: 'No changes to save.',
        severity: 'error',
      });
      return;
    }

    try {
      await savePrograms(batch);
      setSnackbar({
        open: true,
        message: 'Programs saved successfully!',
        severity: 'success',
      });
      fetchPrograms();
    } catch (error) {
      console.error('Failed to save programs:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save programs.',
        severity: 'error',
      });
    }
  };

  const handleProgramChange = (updatedProgram: AdminProgram) => {
    setPrograms((prev: ProgramState[]) =>
      prev.map((p: ProgramState) =>
        p.pgm_id === updatedProgram.pgm_id
          ? { ...p, ...updatedProgram, isChanged: !p.isNew }
          : p,
      ),
    );
  };

  const handleSelectionChange = (newSelection: string[]) => {
    setSelectedPrograms(newSelection);
  };

  const isSaveDisabled = useMemo(() => {
    if (initialPrograms.length !== programs.length) {
      return false;
    }
    const flatProgramIds = new Set(
      programs.map((program: ProgramState) => program.pgm_id),
    );
    if (
      initialPrograms.some(
        (program: ProgramState) => !flatProgramIds.has(program.pgm_id),
      )
    ) {
      return false;
    }
    return programs.every((program: ProgramState) => !program.isChanged);
  }, [initialPrograms, programs]);

  return (
    <Container maxWidth={false}>
      <Box sx={{ my: 2 }}>
        <Typography variant="h4" gutterBottom>
          Program Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddProgram}
          >
            Add Program
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteConfirmation}
            disabled={selectedPrograms.length === 0}
          >
            Delete Selected
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={handleSavePrograms}
            disabled={isSaveDisabled}
          >
            Save Changes
          </Button>
        </Box>
      </Box>
      <ProgramTable
        queryProgramParams={queryProgramParams}
        setQueryProgramParams={setQueryProgramParams}
        programs={programs}
        selectedPrograms={selectedPrograms}
        onSelectionChange={handleSelectionChange}
        onProgramChange={handleProgramChange}
        loadingProgram={loadingProgram}
        totalPage={totalPage}
      />
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the selected programs? This action
            cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeletePrograms} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ProgramsPage;
