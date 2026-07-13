import { Select, MenuItem, SelectChangeEvent } from '@mui/material';

import { Status } from '@/lib/types/structure';

interface Props {
  status: Status;
  onChange: (newStatus: Status) => void;
  disabled?: boolean;
}

export const StatusSelect = ({ status, onChange, disabled }: Props) => {
  const isInactive = status === 'N';

  const getColorStyle = (val: string) => {
    const inactive = val === 'N';
    return {
      bgcolor: inactive ? '#ffebee' : '#e8f5e9',
      color: inactive ? '#c62828' : '#2e7d32',
      borderColor: inactive ? '#ef9a9a' : '#a5d6a7',
    };
  };

  const currentStyle = getColorStyle(status);

  return (
    <Select
      value={status}
      disabled={disabled}
      onChange={(e: SelectChangeEvent) => onChange(e.target.value as Status)}
      variant="standard"
      disableUnderline
      sx={{
        ...currentStyle,
        height: 24,
        fontSize: '0.8125rem',
        fontWeight: 'bold',
        borderRadius: '16px',
        border: '1px solid',
        px: 1,
        '.MuiSelect-select': {
          py: 0,
          pr: '16px !important',
          display: 'flex',
          alignItems: 'center',
        },
        '.MuiSvgIcon-root': { color: 'inherit', right: 2, fontSize: '1rem' },
      }}
      MenuProps={{
        PaperProps: { sx: { borderRadius: 2, mt: 0.5 } },
      }}
    >
      <MenuItem value="Y" dense sx={{ color: '#2e7d32', fontWeight: 500 }}>
        Active
      </MenuItem>
      <MenuItem value="N" dense sx={{ color: '#c62828', fontWeight: 500 }}>
        Inactive
      </MenuItem>
    </Select>
  );
};
