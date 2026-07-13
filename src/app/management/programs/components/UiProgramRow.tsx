'use client';
import React from 'react';
import { TableCell, TableRow, Checkbox, TextField } from '@mui/material';

import { ProgramRef } from '@/lib/types/program';

interface ProgramRowProps {
  program: ProgramRef;
  isSelected: boolean;
  onRowClick: (event: React.MouseEvent<unknown>) => void;
  index: number;
  onProgramChange: (program: ProgramRef) => void;
}

const ProgramRefRow: React.FC<ProgramRowProps> = ({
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
      {/* <TableCell>{index + 1}</TableCell> */}
      <TableCell>
        <TextField
          name="pgm_id"
          value={program.pgm_id}
          onChange={handleChange}
          variant="standard"
        />
      </TableCell>
      <TableCell>
        <TextField
          name="pgm_tcd"
          value={program.pgm_tcd}
          onChange={handleChange}
          variant="standard"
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
          name="strm_cd"
          value={program.strm_cd || ''}
          onChange={handleChange}
          variant="standard"
        />
      </TableCell>
      <TableCell>
        <TextField
          name="mod_cd"
          value={program.mod_cd || ''}
          onChange={handleChange}
          variant="standard"
        />
      </TableCell>
    </TableRow>
  );
};

export default ProgramRefRow;
