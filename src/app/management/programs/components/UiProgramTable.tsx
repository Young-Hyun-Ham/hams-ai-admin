'use client';
import React, { Dispatch, SetStateAction } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  Typography,
  Stack,
  Pagination,
  CircularProgress,
} from '@mui/material';

import ProgramRefRow from './UiProgramRow';

import { ProgramRef } from '@/lib/types/program';
import { UiProgramParam } from '@/lib/types/menu';

interface ProgramTableProps {
  queryProgramParams: UiProgramParam;
  setQueryProgramParams: Dispatch<SetStateAction<UiProgramParam>>;
  programs: ProgramRef[];
  selectedPrograms: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onProgramChange: (program: ProgramRef) => void;
  loadingProgram: boolean;
  totalPage: number;
}

const ProgramRefTable: React.FC<ProgramTableProps> = ({
  queryProgramParams,
  setQueryProgramParams,
  programs,
  selectedPrograms,
  onSelectionChange,
  onProgramChange,
  loadingProgram,
  totalPage,
}) => {
  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelecteds = programs.map((n) => n.pgm_id);
      onSelectionChange(newSelecteds);
      return;
    }
    onSelectionChange([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: string) => {
    const selectedIndex = selectedPrograms.indexOf(id);
    let newSelected: string[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selectedPrograms, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selectedPrograms.slice(1));
    } else if (selectedIndex === selectedPrograms.length - 1) {
      newSelected = newSelected.concat(selectedPrograms.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selectedPrograms.slice(0, selectedIndex),
        selectedPrograms.slice(selectedIndex + 1),
      );
    }
    onSelectionChange(newSelected);
  };

  const isSelected = (id: string) => selectedPrograms.indexOf(id) !== -1;

  return (
    <Paper
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {loadingProgram ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '200px', // give it height to center vertically
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <Box>
          <TableContainer
            sx={{ flexGrow: 1, maxHeight: 'calc(100vh - 350px)' }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={
                        selectedPrograms.length > 0 &&
                        selectedPrograms.length < programs.length
                      }
                      checked={
                        programs.length > 0 &&
                        selectedPrograms.length === programs.length
                      }
                      onChange={handleSelectAllClick}
                    />
                  </TableCell>
                  {/* <TableCell>No</TableCell> */}
                  <TableCell>Program No</TableCell>
                  <TableCell>T-Code</TableCell>
                  <TableCell>Program Name</TableCell>
                  <TableCell>Stream</TableCell>
                  <TableCell>Module</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {programs.map((program, index) => {
                  const isItemSelected = isSelected(program.pgm_id);
                  return (
                    <ProgramRefRow
                      key={program.pgm_id}
                      program={program}
                      isSelected={isItemSelected}
                      onRowClick={(event) => handleClick(event, program.pgm_id)}
                      index={index}
                      onProgramChange={onProgramChange}
                    />
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            sx={{ mt: 2 }}
          >
            <Pagination
              count={totalPage}
              page={queryProgramParams.page}
              onChange={(e, newPage) => {
                const newParam = { ...queryProgramParams, page: newPage };
                setQueryProgramParams(newParam);
              }}
              color="primary"
            />
          </Stack>
        </Box>
      )}
    </Paper>
  );
};

export default ProgramRefTable;
