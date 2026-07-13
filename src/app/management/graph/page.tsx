'use client';

import { Box } from '@mui/material';

import GraphEditor from '@/components/graph/GraphEditor';

export default function BusinessFlowPage() {
  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <GraphEditor />
    </Box>
  );
}
