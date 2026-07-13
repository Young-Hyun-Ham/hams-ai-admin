import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { Check, X } from 'lucide-react';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

const generateExampleData = () => {
  return [
    {
      feature: 'Basic Filtering',
      community: 'Supported',
      enterprise: 'Supported',
    },
    {
      feature: 'Row Grouping',
      community: 'Requires Custom Code',
      enterprise: 'Built-in (aggFunc, rowGroup)',
    },
    { feature: 'Pivoting', community: 'Not Available', enterprise: 'Built-in' },
    {
      feature: 'Server-Side Pagination',
      community: 'Infinite Row Model or Custom (REST)',
      enterprise: 'Server-Side Row Model',
    },
    {
      feature: 'Excel Export',
      community: 'CSV Only',
      enterprise: 'Native Excel Export',
    },
  ];
};

export default function SummaryTab() {
  const [rowData] = useState(generateExampleData());

  const comparisonData = [
    {
      feature: 'Basic Grid (Sort, Filter, Pagination)',
      free: true,
      charge: true,
    },
    { feature: 'Custom Cell Renderers & Editors', free: true, charge: true },
    {
      feature: 'Tree View & Row Grouping',
      free: false,
      charge: true,
      note: '(We simulated this in CustomTab)',
    },
    {
      feature: 'Pivoting & Aggregations (Subtotals)',
      free: false,
      charge: true,
      note: '(We simulated this in GroupSubtotalsTab)',
    },
    {
      feature: 'Server-Side Row Model (Lazy Loading Nodes)',
      free: false,
      charge: true,
    },
    { feature: 'Infinite Row Model (Block Loading)', free: true, charge: true },
    {
      feature: 'Excel Export',
      free: false,
      charge: true,
      note: 'Community only supports CSV',
    },
    { feature: 'Range Selection & Clipboard', free: false, charge: true },
    { feature: 'Integrated Charts', free: false, charge: true },
  ];

  const columnDefs = useMemo<any[]>(
    () => [
      {
        field: 'feature',
        headerName: 'Feature Capability',
        flex: 1.5,
        minWidth: 200,
      },
      { field: 'community', headerName: 'Community (Free)', flex: 1 },
      { field: 'enterprise', headerName: 'Enterprise (Charge)', flex: 1 },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({
      flex: 1,
      minWidth: 100,
      resizable: true,
    }),
    [],
  );

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        overflowY: 'auto',
        p: 1,
      }}
    >
      <Box>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          AG Grid Feature Comparison (Free vs Charge)
        </Typography>

        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead sx={{ bgcolor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Feature</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                  Community (Free)
                </TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                  Enterprise (Charge)
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {comparisonData.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    {row.feature}
                    {row.note && (
                      <Typography
                        variant="caption"
                        sx={{ display: 'block', color: 'text.secondary' }}
                      >
                        {row.note}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {row.free ? (
                      <Check size={20} color="#10b981" />
                    ) : (
                      <X size={20} color="#ef4444" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {row.charge ? (
                      <Check size={20} color="#10b981" />
                    ) : (
                      <X size={20} color="#ef4444" />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Box sx={{ flex: 1, minHeight: 300 }}>
        <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
          Example: Summarizing the grid capabilities
        </Typography>
        <Paper
          elevation={0}
          sx={{
            height: '100%',
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
          }}
        >
          <Box
            className="ag-theme-quartz"
            style={{ height: '100%', width: '100%' }}
          >
            <AgGridReact
              {...defaultGridOptions}
              rowData={rowData}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
            />
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}
