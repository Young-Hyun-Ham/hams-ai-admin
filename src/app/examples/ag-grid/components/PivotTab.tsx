import React, { useMemo, useState } from 'react';
import { Box, Typography, Paper, Alert, AlertTitle, Chip } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

ModuleRegistry.registerModules([AllCommunityModule]);

// 1. Raw Sales Data
const RAW_SALES_DATA = [
  { country: 'United States', year: '2020', product: 'Phones', sales: 500000 },
  { country: 'United States', year: '2020', product: 'Laptops', sales: 750000 },
  { country: 'United States', year: '2021', product: 'Phones', sales: 600000 },
  { country: 'United States', year: '2021', product: 'Laptops', sales: 850000 },
  { country: 'United Kingdom', year: '2020', product: 'Phones', sales: 300000 },
  {
    country: 'United Kingdom',
    year: '2020',
    product: 'Laptops',
    sales: 400000,
  },
  { country: 'United Kingdom', year: '2021', product: 'Phones', sales: 350000 },
  {
    country: 'United Kingdom',
    year: '2021',
    product: 'Laptops',
    sales: 450000,
  },
  { country: 'Germany', year: '2020', product: 'Phones', sales: 250000 },
  { country: 'Germany', year: '2021', product: 'Phones', sales: 300000 },
  { country: 'Germany', year: '2021', product: 'Laptops', sales: 550000 },
  { country: 'France', year: '2020', product: 'Laptops', sales: 420000 },
  { country: 'France', year: '2021', product: 'Laptops', sales: 480000 },
];

/**
 * MANUAL PIVOT UTILITY
 * Transforms flat data into a pivoted structure for AG Grid Community
 */
const pivotData = (
  data: any[],
  rowKey: string,
  pivotKey: string,
  valueKey: string,
) => {
  // A. Find unique pivot values (e.g., unique Years) for columns
  const pivotValues = Array.from(
    new Set(data.map((item) => item[pivotKey])),
  ).sort();

  // B. Group by row key (e.g., Country)
  const groupedRows: Record<string, any> = {};

  data.forEach((item) => {
    const rKey = item[rowKey];
    const pKey = item[pivotKey];
    const val = item[valueKey];

    if (!groupedRows[rKey]) {
      groupedRows[rKey] = { [rowKey]: rKey, total: 0 };
      // Initialize pivot columns with 0
      pivotValues.forEach((pv) => {
        groupedRows[rKey][pv] = 0;
      });
    }

    groupedRows[rKey][pKey] += val;
    groupedRows[rKey].total += val;
  });

  // C. Convert back to array
  const rowData = Object.values(groupedRows);

  return { rowData, pivotValues };
};

export default function PivotTab() {
  // Calculate pivoted data once or when raw data changes
  const { rowData, pivotValues } = useMemo(
    () => pivotData(RAW_SALES_DATA, 'country', 'year', 'sales'),
    [],
  );

  // 2. Generate DYNAMIC Column Definitions
  const columnDefs = useMemo<any[]>(() => {
    const defs: any[] = [
      {
        field: 'country',
        headerName: 'Country',
        pinned: 'left',
        flex: 1.2,
        cellStyle: { fontWeight: 600, backgroundColor: '#f8fafc' },
      },
    ];

    // Add a column for each unique Year found during pivot
    pivotValues.forEach((year) => {
      defs.push({
        field: year.toString(),
        headerName: `${year} Sales`,
        flex: 1,
        valueFormatter: (params: any) =>
          params.value
            ? new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              }).format(params.value)
            : '$0',
        type: 'numericColumn',
      });
    });

    // Add a Total column
    defs.push({
      field: 'total',
      headerName: 'Total Revenue',
      flex: 1,
      pinned: 'right',
      cellStyle: {
        fontWeight: 'bold',
        color: '#10b981',
        backgroundColor: '#ecfdf5',
      },
      valueFormatter: (params: any) =>
        new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(params.value),
    });

    return defs;
  }, [pivotValues]);

  const defaultColDef = useMemo(
    () => ({
      sortable: true,
      resizable: true,
      filter: true,
    }),
    [],
  );

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Alert severity="info" variant="outlined">
        <AlertTitle>Manual JavaScript Pivot (Community Edition)</AlertTitle>
        This tab demonstrates how to achieve <strong>Pivot Grid</strong>{' '}
        functionality without an Enterprise license. We use a custom{' '}
        <code>pivotData()</code> utility to transform flat records into a
        cross-tab format before passing them to the grid.
      </Alert>

      <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
        <Chip
          label="Row Dimension: Country"
          variant="outlined"
          size="small"
          color="primary"
        />
        <Chip
          label="Pivot Dimension: Year"
          variant="outlined"
          size="small"
          color="secondary"
        />
        <Chip label="Value: Sum of Sales" variant="outlined" size="small" />
      </Box>

      <Paper
        elevation={0}
        sx={{ flex: 1, overflow: 'hidden', border: '1px solid #e2e8f0' }}
      >
        <Box
          className="ag-theme-quartz"
          style={{ height: '100%', width: '100%' }}
        >
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            animateRows={true}
          />
        </Box>
      </Paper>
    </Box>
  );
}
