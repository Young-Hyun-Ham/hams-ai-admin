'use client';

// import { ThemeProvider, CssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';

import theme from '@/lib/theme';
import { AlertProvider } from '@/lib/provider/AlertProvider';

import '@/lib/grid/ag-grid.ts';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: 'mui' }}>
      <ThemeProvider theme={theme}>
        <AlertProvider>
          <CssBaseline />
          {children}
        </AlertProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
