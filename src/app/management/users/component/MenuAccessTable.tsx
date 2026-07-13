'use client';

import { Box, Typography, Divider } from '@mui/material';
import { GridOptions, themeQuartz } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useTranslation } from 'react-i18next';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

export default function MenuAccessTable() {
  // ✅ i18n의 t 함수 사용
  const { t } = useTranslation();
  // Column definitions
  const columnMenuAccessDefs = [
    {
      field: 'access',
      headerName: t('Access'),
      sortable: true,
      filter: true,
    },
    {
      field: 'Menu',
      headerName: t('Menu'),
      sortable: true,
      filter: true,
    },
  ];

  const myTheme = themeQuartz.withParams({
    wrapperBorder: false,
  });

  // Use default grid options with customizations
  const gridMenuAccessOptions: GridOptions = {
    ...defaultGridOptions,
    theme: myTheme,
    pagination: false,
    rowData: [], // Bind rowData from state
    columnDefs: columnMenuAccessDefs, // Bind column definitions
    noRowsOverlayComponentParams: {
      message: `${t('Please Select the User')}`,
    },
  };
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
        px={1.5}
        py={1}
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Menu Access')}
        </Typography>
      </Box>
      <Divider />
      <AgGridReact {...gridMenuAccessOptions} />
    </Box>
  );
}
