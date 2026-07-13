'use client';

import { Box } from '@mui/material';

import RouteBuider from '../../../components/RouterBuilder/RouterBuilder';

import { RouterProvider } from '@/context/RouterContext';

export default function RouterBuiberScreen() {
  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <RouterProvider>
        <RouteBuider />
      </RouterProvider>
    </Box>
  );
}
