import React, {
  useMemo,
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Alert,
  InputBase,
  Menu,
  MenuItem,
  OutlinedInput,
  Select,
  Snackbar,
  Checkbox,
} from '@mui/material';
import { AgGridReact, CustomCellEditorProps } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

// Natively integrated Multi-Select Cell Editor via MUI, rendering inline.
const MultiSelectCellEditor = React.forwardRef(
  (props: CustomCellEditorProps, ref) => {
    // Initialize state robustly parsing string into array
    const [value, setValue] = useState<string[]>(() => {
      if (!props.value) return [];
      return String(props.value)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    });

    // Track value sync immediately to ensure getValue retrieves correctly on unmount
    const syncValue = useRef(value);

    React.useImperativeHandle(ref, () => ({
      getValue() {
        return syncValue.current.join(', ');
      },
    }));

    const handleChange = (event: any) => {
      const val =
        typeof event.target.value === 'string'
          ? event.target.value.split(',')
          : event.target.value;
      setValue(val);
      syncValue.current = val;
    };

    return (
      <Select
        multiple
        defaultOpen={true} // Auto-open the dropdown when cell enters edit mode
        value={value}
        onChange={handleChange}
        onClose={() => props.api.stopEditing(false)} // Safely trigger commit via Grid API when dropdown collapses
        input={
          <OutlinedInput
            sx={{
              height: '100%',
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            }}
          />
        }
        renderValue={(selected) => selected.join(', ')}
        // ag-custom-component-popup allows MUI portals to stay open without triggering AG grid clickaway
        MenuProps={{ className: 'ag-custom-component-popup' }}
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: 'white',
          '& .MuiSelect-select': { display: 'flex', alignItems: 'center' },
        }}
      >
        {['Option A', 'Option B', 'Option C', 'Option D'].map((name) => (
          <MenuItem key={name} value={name}>
            <Checkbox
              checked={value.includes(name)}
              size="small"
              sx={{ p: 0.5, mr: 1 }}
            />
            {name}
          </MenuItem>
        ))}
      </Select>
    );
  },
);
MultiSelectCellEditor.displayName = 'MultiSelectCellEditor';

// 2. Custom Cell Renderer for Restricted Copy
const RestrictedCopyRenderer = (props: any) => {
  return (
    <div
      onCopy={(e) => {
        e.preventDefault();
        e.clipboardData?.setData('text/plain', '*** RESTRICTED ***');
      }}
      style={{
        userSelect: 'text',
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {props.value}
    </div>
  );
};

// 3. Custom Cell Renderer for Community Tree Hierarchy Simulation
const TreeCellRenderer = (props: any) => {
  const { value, data, context } = props;
  // Fallback to empty defaults if data is missing
  if (!data) return null;

  const { depth = 0, isGroup = false, expanded = false, id } = data;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (context && context.toggleTreeRow) {
      context.toggleTreeRow(id);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        paddingLeft: `${depth * 24}px`,
      }}
    >
      {isGroup ? (
        <Box
          component={'span'}
          onClick={handleToggle}
          style={{
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            width: '20px',
            justifyContent: 'center',
            fontSize: '10px',
          }}
        >
          {expanded ? '▼' : '▶'}
        </Box>
      ) : (
        <span style={{ width: '20px', display: 'inline-block' }}></span>
      )}
      <span style={{ marginLeft: '4px', fontWeight: isGroup ? 600 : 400 }}>
        {value}
      </span>
    </div>
  );
};

const generateData = (): any[] => {
  const data = [];
  const categories = [
    'Option A',
    'Option B',
    'Option A, Option C',
    'Option D',
    'Option C, Option D',
    '',
  ];

  for (let i = 1; i <= 150; i++) {
    data.push({
      id: i,
      name: `Detailed Record ${i}`,
      category: categories[i % categories.length],
      amount: Number((Math.random() * 500 - 100).toFixed(3)), // Random amount between -100 to 400
      isHidden: i % 15 === 0, // Every 15th record is hidden by default
    });
  }
  return data;
};

const initialTreeData: any[] = [
  {
    id: 101,
    name: 'Global Tech Corp',
    isGroup: true,
    expanded: true,
    depth: 0,
    category: '',
    amount: null,
  },
  {
    id: 102,
    name: 'Engineering Div',
    isGroup: true,
    expanded: true,
    depth: 1,
    parentId: 101,
    category: '',
    amount: null,
  },
  {
    id: 103,
    name: 'Alice (Lead)',
    depth: 2,
    parentId: 102,
    category: 'Option A',
    amount: 150.0,
  },
  {
    id: 104,
    name: 'Bob (Dev)',
    depth: 2,
    parentId: 102,
    category: 'Option B, Option C',
    amount: 90.5,
  },
  {
    id: 105,
    name: 'Sales Div',
    isGroup: true,
    expanded: false,
    depth: 1,
    parentId: 101,
    category: '',
    amount: null,
  },
  {
    id: 106,
    name: 'Charlie',
    depth: 2,
    parentId: 105,
    category: 'Option D',
    amount: 200.0,
  },
  {
    id: 107,
    name: 'Regional Office',
    isGroup: true,
    expanded: true,
    depth: 0,
    category: '',
    amount: null,
  },
  {
    id: 108,
    name: 'Dave',
    depth: 1,
    parentId: 107,
    category: 'Option A',
    amount: 80.0,
  },
  {
    id: 109,
    name: 'Eve',
    depth: 1,
    parentId: 107,
    category: 'Option B',
    amount: 110.0,
  },
];

export default function CustomTab() {
  const gridRef = useRef<AgGridReact>(null);
  const [gridKey, setGridKey] = useState(0); // For dynamic reinitialization
  const [rowData, setRowData] = useState<any[]>([]);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    void (async () => {
      await Promise.resolve();
      setRowData(generateData());
    })();
  }, []);
  const [showHiddenRecords, setShowHiddenRecords] = useState(true);
  const [viewMode, setViewMode] = useState<'Standard' | 'Tree'>('Standard');

  // Tree Mode specific states
  const [treeData, setTreeData] = useState<any[]>(initialTreeData);
  const toggleTreeRow = useCallback((id: number) => {
    setTreeData((prev: any[]) =>
      prev.map((row: any) =>
        row.id === id ? { ...row, expanded: !row.expanded } : row,
      ),
    );
  }, []);

  const visibleTreeData = useMemo<any[]>(() => {
    const result = [];
    let skippingLevel = -1;

    for (const row of treeData) {
      // If we are currently skipping a level, check if this node is deeply nested under it
      if (skippingLevel !== -1 && row.depth > skippingLevel) {
        continue;
      }
      // If we jump back out to an equal or higher level, we stop skipping
      if (row.depth <= skippingLevel) {
        skippingLevel = -1;
      }

      result.push(row);

      // If we hit a collapsed group, we start skipping descendants
      if (row.isGroup && !row.expanded) {
        skippingLevel = row.depth;
      }
    }
    return result;
  }, [treeData]);

  // Custom right-click context menu state
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
    rowData: any;
  } | null>(null);

  // Track cell value changes
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);

  const columnDefs = useMemo<any[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      { field: 'name', headerName: 'Name', flex: 1 },
      {
        field: 'category',
        headerName: 'Category (Multi-Select)',
        flex: 1.5,
        editable: true,
        cellEditor: MultiSelectCellEditor,
        valueSetter: (params: any) => {
          // Explicitly intercept AG Grid's set sequence
          const newValueStr = String(params.newValue || '');
          const oldValueStr = String(params.oldValue || '');
          if (newValueStr !== oldValueStr) {
            params.data.category = newValueStr; // Force string update
            return true; // Return true to explicitly tell AG Grid the value changed so it triggers onCellValueChanged
          }
          return false;
        },
      },
      {
        field: 'amount',
        headerName: 'Amount (Auto-correction Float)',
        flex: 1,
        editable: true,
        // Auto-correction floating point (Keep exactly 2 decimal points)
        valueSetter: (params: any) => {
          let newVal = parseFloat(params.newValue);
          if (isNaN(newVal)) return false; // Reject invalid input
          // Auto correct by rounding to 2 decimal places
          newVal = Math.round(newVal * 100) / 100;
          params.data.amount = newVal;
          return true; // Indicate value was updated
        },
      },
      {
        field: 'secret',
        headerName: 'Secret Copy (Restricted)',
        valueGetter: () => 'Confidential',
        flex: 1,
        cellRenderer: RestrictedCopyRenderer,
      },
    ],
    [],
  );

  // Construct Custom columnDefs specifically for Tree Mode by replacing the 'name' column renderer
  const treeColumnDefs = useMemo<any[]>(
    () => [
      { field: 'id', headerName: 'ID', width: 80 },
      {
        field: 'name',
        headerName: 'Hierarchy Name',
        flex: 1.5,
        cellRenderer: TreeCellRenderer,
      },
      ...columnDefs.slice(2), // Inject standard multi-select and numeric editors
    ],
    [columnDefs],
  );

  const defaultColDef = useMemo(
    () => ({
      sortable: true,
      resizable: true,
    }),
    [],
  );

  // Record hide / unhide filter
  const isExternalFilterPresent = useCallback(() => {
    return !showHiddenRecords;
  }, [showHiddenRecords]);

  const doesExternalFilterPass = useCallback((node: any) => {
    return !node.data.isHidden;
  }, []);

  // Removed processCellForClipboard because it's an Enterprise feature
  // Instead we handle it in RestrictedCopyRenderer using the native onCopy event

  // Right-click context menu handler
  const onCellContextMenu = useCallback((params: any) => {
    const event = params.event as MouseEvent;
    event.preventDefault(); // Prevent standard browser menu
    setContextMenu({
      mouseX: event.clientX - 2,
      mouseY: event.clientY - 4,
      rowData: params.data,
    });
  }, []);

  const handleContextClose = () => {
    setContextMenu(null);
  };

  const handleAction = (action: string) => {
    alert(`${action} executed on: ${contextMenu?.rowData?.name}`);
    handleContextClose();
  };

  // Event handler for mapping cell value changes natively
  const onCellValueChanged = useCallback((params: any) => {
    const colId = params.column.getId();
    const rowIndex = params.node?.rowIndex ?? 'Unknown';
    setSnackbarMsg(
      `Edit Cell [${colId}] Row ${Number(rowIndex) + 1}: "${params.oldValue}" ➔ "${params.newValue}"`,
    );

    // Only update master rowData state effectively if actually changed
    if (params.oldValue !== params.newValue) {
      setRowData((prev: any[]) =>
        prev.map((row: any) =>
          row.id === params.data.id ? { ...params.data } : row,
        ),
      );
    }
  }, []);

  // Event reinitialization dynamic grid
  const reinitializeGrid = () => {
    // Generate new key to force unmount & remount
    setGridKey(Date.now());
  };

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      <Alert severity="info">
        <strong>Custom Implementation Features:</strong> Multi-select cell
        editor, Float Auto-correction (Amount column), Hidden record filtering,
        Drag & Drop Standard/Tree Mock, Copy restrictions, Quick Search, Right
        Click Context Menu, Dynamic Grid Reinitialization.
      </Alert>

      <Box
        sx={{
          display: 'flex',
          gap: 0.5,
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        {/* Grid cell search */}
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #e2e8f0',
            height: 36,
            width: 200,
          }}
        >
          <InputBase
            placeholder="Grid cell search..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            sx={{ flex: 1, fontSize: '14px' }}
          />
        </Paper>

        {/* Record hide / unhide */}
        <Button
          variant="outlined"
          size="small"
          onClick={() => {
            setShowHiddenRecords(!showHiddenRecords);
            gridRef.current?.api.onFilterChanged(); // Trigger filter re-evaluation
          }}
        >
          {showHiddenRecords ? 'Hide Hidden Records' : 'Show Hidden Records'}
        </Button>

        {/* Event reinitialization dynamic grid */}
        <Button
          variant="outlined"
          size="small"
          color="secondary"
          onClick={reinitializeGrid}
        >
          Re-initialize Grid
        </Button>

        {/* Grid drag & drop (Tree <-> Standard) Mock */}
        <Button
          variant="contained"
          size="small"
          color="primary"
          onClick={() =>
            setViewMode((prev) => (prev === 'Standard' ? 'Tree' : 'Standard'))
          }
        >
          View Mode: {viewMode} (Click to toggle)
        </Button>
      </Box>

      {/* Grid container */}
      <Paper
        elevation={0}
        sx={{ flex: 1, overflow: 'hidden', border: '1px solid #e2e8f0' }}
      >
        <Box
          className="ag-theme-quartz"
          sx={{
            height: '100%',
            width: '100%',
          }}
        >
          {viewMode === 'Tree' ? (
            <AgGridReact
              {...defaultGridOptions}
              key={`${gridKey}-tree`}
              ref={gridRef}
              rowData={visibleTreeData}
              columnDefs={treeColumnDefs}
              defaultColDef={defaultColDef}
              getRowId={(params) => String(params.data.id)}
              context={{ toggleTreeRow }}
              animateRows={true}
              onCellValueChanged={(params) => {
                setSnackbarMsg(
                  `Tree Edit [${params.column.getId()}] "${params.data.name}": "${params.oldValue}" ➔ "${params.newValue}"`,
                );
                // Sync tree state
                if (params.oldValue !== params.newValue) {
                  setTreeData((prev) =>
                    prev.map((row) =>
                      row.id === params.data.id ? { ...params.data } : row,
                    ),
                  );
                }
              }}
            />
          ) : (
            <AgGridReact
              {...defaultGridOptions}
              key={gridKey}
              ref={gridRef}
              rowData={rowData}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              getRowId={(params) => String(params.data.id)} // Soft data refresh without breaking UI state
              quickFilterText={searchText} // Quick search filter
              isExternalFilterPresent={isExternalFilterPresent}
              doesExternalFilterPass={doesExternalFilterPass}
              onCellContextMenu={onCellContextMenu}
              preventDefaultOnContextMenu={true}
              onCellValueChanged={onCellValueChanged}
              pagination={true}
              paginationPageSize={50}
              paginationPageSizeSelector={[10, 20, 50, 100]}
            />
          )}
        </Box>
      </Paper>

      {/* Right Click Menu */}
      <Menu
        open={contextMenu !== null}
        onClose={handleContextClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null
            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
            : undefined
        }
      >
        <MenuItem onClick={() => handleAction('View Details')}>
          View Details
        </MenuItem>
        <MenuItem onClick={() => handleAction('Edit Record')}>
          Edit Record
        </MenuItem>
        <MenuItem
          onClick={() => handleAction('Delete')}
          sx={{ color: 'error.main' }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        * Note: Try editing the Amount column with long floats like `1.5555`.
        Try copy-pasting the Secret row. Right click a row!
      </Typography>

      <Snackbar
        open={!!snackbarMsg}
        autoHideDuration={4000}
        onClose={() => setSnackbarMsg(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbarMsg(null)}
          severity="info"
          sx={{ width: '100%', fontWeight: 500 }}
        >
          {snackbarMsg}
        </Alert>
      </Snackbar>
    </Box>
  );
}
