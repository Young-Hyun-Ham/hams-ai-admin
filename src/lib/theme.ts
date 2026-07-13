'use client';
import { createTheme } from '@mui/material/styles';
import type {} from '@mui/x-data-grid/themeAugmentation';

import { COLORS as RAW_COLORS } from '@/lib/constants/color';
export type Colors = typeof RAW_COLORS;
export const COLORS = RAW_COLORS;

declare module '@mui/material/styles' {
  interface TypographyVariants {
    subtitle3: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    subtitle3?: React.CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    subtitle3: true;
  }
}

declare module '@mui/material/Chip' {
  interface ChipPropsVariantOverrides {
    card: true;
  }
}

const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: {
      main: COLORS.primary.main,
      dark: COLORS.primary.dark,
      light: COLORS.primary.light,
      contrastText: COLORS.primary.contrastText,
    },
    error: {
      main: COLORS.error.main,
      dark: COLORS.error.dark,
      light: COLORS.error.light,
      contrastText: COLORS.error.contrastText,
    },
    warning: {
      main: COLORS.warning.main,
      dark: COLORS.warning.dark,
      light: COLORS.warning.light,
      contrastText: COLORS.warning.contrastText,
    },
    success: {
      main: COLORS.success.main,
      dark: COLORS.success.dark,
      light: COLORS.success.light,
      contrastText: COLORS.success.contrastText,
    },
    text: {
      primary: COLORS.text.primary,
      secondary: COLORS.text.secondary,
      disabled: COLORS.text.disabled,
    },
    action: {
      active: COLORS.action.active,
      hover: COLORS.action.hover,
      selected: COLORS.action.selected,
      focus: COLORS.action.focus,
      disabled: COLORS.action.disabled,
      disabledBackground: COLORS.action.disabledBackground,
    },
    background: {
      default: COLORS.background.default,
      paper: COLORS.background.paper,
    },
    grey: COLORS.grey,
  },
  typography: {
    fontFamily: 'var(--font-roboto)',
    subtitle3: {
      fontWeight: 500,
      fontSize: '12px',
      lineHeight: '12px',
      letterSpacing: '0.14px',
    },
    subtitle1: {
      fontWeight: 500,
      paddingLeft: '4px',
      paddingBottom: '6px',
      paddingTop: '6px',
      fontSize: '14px',
      lineHeight: '20px',
      letterSpacing: '0.14px',
      '& span': {
        marginLeft: '8px',
        color: COLORS.primary.main,
      },
    },
  },
  components: {
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          '& .MuiInputBase-input': {
            padding: '4px 8px',
            height: '24px',
            fontSize: '12px',
            lineHeight: '12px',
          },
          '& .MuiInputBase-input::placeholder': {
            color: COLORS.text.disabled,
          },
          '& .MuiFormHelperText-root': {
            margin: '3px 2px 0px 2px',
            fontSize: '10px',
            lineHeight: '14px',
          },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        size: 'small',
        variant: 'contained',
      },
      styleOverrides: {
        root: {
          borderRadius: '6px',
          height: '30px',
          fontsize: '13px',
          lineHeight: '22px',
        },
        outlined: {
          border: `1px solid ${COLORS.text.primary}`,
          color: COLORS.text.primary,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: '700',
          fontSize: '15px',
          color: '#94a3b8',
          minWidth: '160px',
          minHeight: 36,
          py: 1,
          '&.Mui-selected': { color: '#5c67f2' },
          '&:hover': { color: '#6366f1' },
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '.MuiTableCell-root': {
            padding: '2px 10px',
            lineHeight: '18px',
            height: '30px',
          },
        },
      },
    },
    MuiChip: {
      variants: [
        {
          props: { variant: 'card' },
          style: {
            fontSize: '12px',
            height: '20px',
          },
        },
      ],
    },
    MuiInputAdornment: {
      styleOverrides: {
        root: {
          marginRight: '-8px',
        },
      },
    },
    MuiDataGrid: {
      defaultProps: {
        rowHeight: 30,
        columnHeaderHeight: 32,
      },
      styleOverrides: {
        root: {
          // borderRadius: 8,
          // borderWidth: 1,
          // borderStyle: 'solid',
          paddingLeft: 8,
          paddingRight: 8,
          paddingTop: 4,
          paddingBottom: 4,
          '& .MuiDataGrid-columnHeader': {
            fontSize: 13,
            fontWeight: 600,
          },
          '& .MuiDataGrid-cell': {
            fontSize: 13,
          },
          '& .MuiDataGrid-row.Mui-hover': {
            backgroundColor: COLORS.text.states.hover,
          },
          '& .MuiDataGrid-row.Mui-selected': {
            backgroundColor: COLORS.blueGrey[100],
          },
        },
      },
    },
  },
});
export default theme;
