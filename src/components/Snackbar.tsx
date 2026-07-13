import { Alert, Snackbar } from '@mui/material';
import { COLORS } from '@/lib/theme';

function CustomSnackbar({ isOpen, type, message, handleSnackbarClose }: any) {
  if (!isOpen) {
    return null;
  }

  return (
    <Snackbar
      open={isOpen}
      autoHideDuration={3000}
      onClose={handleSnackbarClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      sx={{
        minWidth: '320px',
        height: '38px',

        boxShadow: '0px 3px 5px -1px #00000033',
        '& .MuiPaper-root': {
          px: 1,
          py: 0,
          color: COLORS.common.white,
          backgroundColor: '#323232',
        },
        '& .MuiAlert-icon': {
          mr: 1,
        },
        '& .MuiSvgIcon-root': {
          fill: COLORS.common.white,
        },
      }}
    >
      <Alert
        onClose={handleSnackbarClose}
        severity={type}
        sx={{ width: '100%' }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}

export default CustomSnackbar;
