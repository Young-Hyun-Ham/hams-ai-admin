'use client';

import React, { useState } from 'react';
import { IconButton, Menu, MenuItem, ListItemText } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { ICellRendererParams } from 'ag-grid-community';

interface ActionMenuParams extends ICellRendererParams {
  onDelete: (rowData: any) => void;
}

export default function ActionMenuCellRenderer(params: ActionMenuParams) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const isDisabled = !(
    params.data?.crudStatus === 'I' || params.data?.crudStatus == null
  );

  const handleOpen = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const handleDelete = () => {
    handleClose();
    params.onDelete?.(params.data);
  };

  return (
    <>
      <IconButton
        size="small"
        onClick={handleOpen}
        disabled={isDisabled}
        sx={{ p: 0.5 }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={handleDelete}>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
