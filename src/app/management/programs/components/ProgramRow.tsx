'use client';
import React from 'react';
import { TableCell, TableRow, Checkbox, TextField } from '@mui/material';

import { AdminProgram } from '@/lib/types/program';

interface ProgramRowProps {
  program: AdminProgram;
  isSelected: boolean;
  onRowClick: (event: React.MouseEvent<unknown>) => void;
  index: number;
  onProgramChange: (program: AdminProgram) => void;
}

const ProgramRow: React.FC<ProgramRowProps> = ({
  program,
  isSelected,
  onRowClick,
  index,
  onProgramChange,
}) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    onProgramChange({ ...program, [name]: value });
  };

  return (
    <TableRow
      hover
      onClick={onRowClick}
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={-1}
      key={program.pgm_id}
      selected={isSelected}
    >
      <TableCell padding="checkbox">
        <Checkbox checked={isSelected} />
      </TableCell>
      <TableCell>{index + 1}</TableCell>
      <TableCell>
        <TextField
          name="pgm_nr"
          value={program.pgm_id}
          onChange={handleChange}
          variant="standard"
          disabled
        />
      </TableCell>
      <TableCell>
        <TextField
          name="pgm_nm"
          value={program.pgm_nm}
          onChange={handleChange}
          variant="standard"
        />
      </TableCell>
      <TableCell>
        <TextField
          name="pgm_link"
          value={program.pgm_link || ''}
          onChange={handleChange}
          variant="standard"
        />
      </TableCell>
    </TableRow>
  );
};

export default ProgramRow;
