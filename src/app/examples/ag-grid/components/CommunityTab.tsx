import React, { useMemo, useState, useRef, useCallback } from 'react';
import { Box, Typography, Button, Paper, Alert } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

// Generate huge amount of data for performance optimization example
const generateData = () => {
  const data = [];
  for (let i = 0; i < 1000; i++) {
    data.push({
      id: i,
      name: `Record ${i}`,
      email: `user${i}@example.com`,
      phone: `+1 555 ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 9000) + 1000}`,
      address: `${Math.floor(Math.random() * 999)} Main Street, City ${i}`,
      company: `Enterprise ${Math.floor(Math.random() * 50)} LLC`,
      notes: `This is a long text area constraint note for record ${i}. Please edit me to see the textarea cell editor in action.`,
      status: i % 2 === 0 ? 'Active' : 'Inactive',
      value: Math.random() * 1000,
      hiddenField: `Secret ${i}`, // For column hide example
    });
  }
  return data;
};

export default function CommunityTab() {
  const gridRef = useRef<AgGridReact>(null);
  // Using useMemo to generate data prevents Fast Refresh from keeping old blank state
  const rowData = useMemo(() => generateData(), []);
  const [isColHidden, setIsColHidden] = useState(false);

  const columnDefs = useMemo<any[]>(
    () => [
      {
        field: 'id',
        headerName: 'ID',
        width: 100, // Column width control
        rowDrag: true, // Grid drag row
        pinned: 'left', // Freeze columns
        lockPosition: true,
      },
      {
        field: 'name',
        headerName: 'Name', // Grid header
        width: 200, // Fixed width
        resizable: true, // Adjustable header size
        pinned: 'left', // Freeze the 2nd column as requested
      },
      {
        field: 'email',
        headerName: 'Email Address',
        width: 250,
      },
      {
        field: 'phone',
        headerName: 'Phone Number',
        width: 220,
      },
      {
        field: 'address',
        headerName: 'Address Location',
        width: 300,
      },
      {
        field: 'company',
        headerName: 'Company Name',
        width: 250,
      },
      {
        field: 'notes',
        headerName: 'Notes (Text Area)',
        width: 300, // Fixed width instead of flex to force X scroll
        editable: true,
        cellEditor: 'agLargeTextCellEditor', // Grid textarea cell
        cellEditorPopup: true,
        cellEditorParams: {
          maxLength: 500,
          rows: 5,
          cols: 40,
        },
      },
      {
        field: 'value',
        headerName: 'Value',
        width: 150,
      },
      {
        field: 'hiddenField',
        headerName: 'Hidden Data',
        width: 150,
        hide: isColHidden, // Column hide
      },
      {
        field: 'status',
        headerName: 'Status (Pinned Right)',
        width: 180,
        pinned: 'right', // Freeze column right side
        cellStyle: (params: any) => {
          // Cells in pinned columns (left/right) have an opaque background from the theme that hides the row background.
          // We must explicitly apply the bottom row background color here to make it match perfectly.
          if (params.node.rowPinned === 'bottom') {
            return {
              backgroundColor: '#e2e8f0',
              fontWeight: 'bold',
              borderTop: '2px solid #94a3b8',
              color: '#0f172a',
            };
          }
          return { backgroundColor: '#f8fafc', fontWeight: 'bold' };
        },
      },
    ],
    [isColHidden],
  );

  const defaultColDef = useMemo(
    () => ({
      sortable: true,
      filter: true,
      resizable: true, // Adjustable header size
    }),
    [],
  );

  const toggleColumnHide = useCallback(() => {
    setIsColHidden((prev) => !prev);
  }, []);

  const calculateTotal = useCallback((api: any) => {
    let totalValue = 0;
    api.forEachNode((node: any) => {
      // Ignore the pinned bottom row itself
      if (
        node.rowPinned !== 'bottom' &&
        node.data &&
        !isNaN(Number(node.data.value))
      ) {
        totalValue += Number(node.data.value);
      }
    });

    // Set pinned row
    api.setGridOption('pinnedBottomRowData', [
      {
        // Tránh gán text vào cột ID vì nó có chứa rowDrag / định dạng số, dễ gây lỗi parse (hiển thị Invalid)
        name: 'TOTAL',
        email: '',
        phone: '',
        address: '',
        company: '',
        notes: '',
        status: '',
        value: totalValue,
        hiddenField: '',
      },
    ]);
  }, []);

  const onGridReady = useCallback(
    (params: any) => {
      calculateTotal(params.api);
    },
    [calculateTotal],
  );

  const getRowStyle = (params: any) => {
    if (params.node.rowPinned === 'bottom') {
      return {
        backgroundColor: '#e2e8f0',
        fontWeight: 'bold',
        borderTop: '2px solid #94a3b8',
        color: '#0f172a',
      } as any;
    }
    return undefined;
  };

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      <Alert severity="success">
        <strong>Native Support Features:</strong> Freeze columns (ID), Grid
        header, Adjustable header size (resizable), Textarea cell editor
        (Notes), Performance optimization (Virtualization rendering 10k rows
        easily), Column hide (Toggle button), Column width control, and Row Drag
        (ID column).
      </Alert>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button variant="contained" onClick={toggleColumnHide}>
          {isColHidden
            ? 'Show "Hidden Data" Column'
            : 'Hide "Hidden Data" Column'}
        </Button>
        <Typography variant="body2" color="text.secondary">
          Try dragging a row using the icon in the ID column. Double click
          `Notes` to see Text Area editor.
        </Typography>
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
            {...defaultGridOptions}
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            rowDragManaged={true} // Auto manage row dragging reordering
            animateRows={true}
            onGridReady={onGridReady}
            getRowStyle={getRowStyle}
            // Performance optimization - AG Grid does DOM virtualization by default
          />
        </Box>
      </Paper>
    </Box>
  );
}
