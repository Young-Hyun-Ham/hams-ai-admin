import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Box, Typography, Button, Alert, AlertTitle } from '@mui/material';
import { AgGridReact, CustomFilterProps } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

// 2. User-defined filter application for grid
const CustomTextFilter = React.forwardRef((props: CustomFilterProps, ref) => {
  const [filterText, setFilterText] = useState<string>('');

  React.useImperativeHandle(ref, () => ({
    doesFilterPass(params: any) {
      const value = props.getValue(params.node).toString().toLowerCase();
      return value.includes(filterText.toLowerCase());
    },
    isFilterActive() {
      return filterText !== '';
    },
    getModel() {
      if (!this.isFilterActive()) return null;
      return { value: filterText };
    },
    setModel(model: any) {
      setFilterText(model ? model.value : '');
    },
  }));

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilterText(e.target.value);
    (props as any).filterChangedCallback();
  };

  return (
    <Box
      sx={{ p: 2, bgcolor: '#fff', border: '1px solid #ccc', borderRadius: 1 }}
    >
      <Typography variant="caption" sx={{ display: 'block', mb: 1 }}>
        Custom Filter
      </Typography>
      <input
        type="text"
        value={filterText}
        onChange={onChange}
        placeholder="Type to filter..."
        style={{ padding: '4px', filter: 'none', border: '1px solid #eee' }}
      />
    </Box>
  );
});
CustomTextFilter.displayName = 'CustomTextFilter';

export default function AdditionalFeaturesTab() {
  const gridRef = useRef<AgGridReact>(null);

  const [rowData] = useState([
    {
      id: '1',
      department: 'Engineering',
      role: 'Developer',
      salary: 120000,
      active: 'Yes',
      category: 'Backend',
    },
    {
      id: '2',
      department: 'Engineering',
      role: 'Manager',
      salary: 150000,
      active: 'No',
      category: 'Frontend',
    },
    {
      id: '3',
      department: 'HR',
      role: 'Recruiter',
      salary: 80000,
      active: 'Yes',
      category: 'Talent',
    },
    {
      id: '4',
      department: 'Sales',
      role: 'Executive',
      salary: 110000,
      active: 'Yes',
      category: 'Enterprise',
    },
    {
      id: '5',
      department: 'Engineering',
      role: 'QA',
      salary: 95000,
      active: 'No',
      category: 'Testing',
    },
  ]);

  const columnDefs = useMemo<any[]>(
    () => [
      // 1. Groupby function with added sorting capability (Header Grouping + Sorting)
      {
        headerName: 'Organization (Grouped Headers)',
        children: [
          { field: 'id', width: 70, pinned: 'left' }, // 9. Fixed columns
          {
            field: 'department',
            headerName: 'Department',
            sortable: true,
            filter: CustomTextFilter, // 2. User-defined filter
          },
          {
            field: 'role',
            sortable: true,
            // 10. Auto-resizing for grid cell combo box width
            // Using standard HTML select inside cell editor which inherently resizes natively
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: {
              values: [
                'Developer',
                'Manager',
                'Recruiter',
                'Executive',
                'QA',
                'A very long role name to test auto-resize combo box width',
              ],
            },
          },
        ],
      },
      {
        headerName: 'Details',
        children: [
          { field: 'salary', aggFunc: 'sum' }, // Auto-sum applies to this column
          { field: 'category' },
          { field: 'active' },
        ],
      },
    ],
    [],
  );

  const defaultColDef = useMemo(
    () => ({
      editable: true, // 6. Editable grid functionality
      sortable: true,
      resizable: true,
      minWidth: 100,
    }),
    [],
  );

  // 5. Cell auto-fit (horizontal area of the grid)
  const sizeToFit = useCallback(() => {
    gridRef.current?.api.sizeColumnsToFit();
  }, []);

  // 12. Auto-sum all row (Pinned Bottom Row workaround for Community)
  const calculateTotal = useCallback((api: any) => {
    let totalSalary = 0;
    api.forEachNode((node: any) => {
      // Ignore the pinned bottom row itself
      if (
        node.rowPinned !== 'bottom' &&
        node.data &&
        !isNaN(Number(node.data.salary))
      ) {
        totalSalary += Number(node.data.salary);
      }
    });

    // Set pinned row
    api.setGridOption('pinnedBottomRowData', [
      {
        id: 'TOTAL',
        department: '',
        role: '',
        salary: totalSalary,
        active: '',
        category: '',
      },
    ]);
  }, []);

  const onGridReady = useCallback(
    (params: any) => {
      calculateTotal(params.api);
    },
    [calculateTotal],
  );

  const onCellValueChanged = useCallback(
    (params: any) => {
      if (params.colDef.field === 'salary') {
        calculateTotal(params.api);
      }
    },
    [calculateTotal],
  );

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Alert severity="info" sx={{ mb: 1 }}>
        <AlertTitle>Additional Features Included:</AlertTitle>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
          <li>
            <strong>Groupby / Multi-sort:</strong> Use grouped headers. Hold{' '}
            <code>Shift</code> while clicking column headers for Multi-sort.
          </li>
          <li>
            <strong>User-defined filter:</strong> Click the filter icon on
            &ldquo;Department&quot;.
          </li>
          <li>
            <strong>Text Selection Prevention:</strong> Text within cells cannot
            be highlighted via dragging.
          </li>
          <li>
            <strong>Resizable Container:</strong> Drag the bottom-right corner
            of the grid frame below to dynamically resize the vertical bottom
            area.
          </li>
          <li>
            <strong>Cell Auto-Fit:</strong> Click the &quot;Auto-Size
            Columns&ldquo; button.
          </li>
          <li>
            <strong>Editable Grid & Auto-resize Combo:</strong> Double tap on
            &apos;Role&apos; or &apos;Salary&apos; to edit. The dropdown
            stretches based on its massive longest value.
          </li>
          <li>
            <strong>Move Headers:</strong> ID is pinned left. You can drag and
            swap &quot;Department&quot; and &quot;Role&quot;.
          </li>
          <li>
            <strong>Scroll Position:</strong> The scroll and position remain
            stable after sorting native behavior.
          </li>
          <li>
            <strong>Auto-Sum All Row:</strong> Edit any salary and hit Enter.
            The Bottom Pinned Row calculates the total automatically.
          </li>
        </ul>
      </Alert>

      <Box sx={{ display: 'flex', gap: 2 }}>
        <Button variant="contained" onClick={sizeToFit}>
          Auto-Size / Auto-Fit Columns
        </Button>
      </Box>

      {/* 4. Grid component bottom area resize feature */}
      <Box
        sx={{
          border: '1px solid #ccc',
          padding: '4px',
          display: 'flex',
          flexDirection: 'column',
          resize:
            'vertical' /* Crucial css for dragging to resize vertical container */,
          overflow: 'hidden',
          minHeight: '200px',
          height: '400px', // Initial height that can be dragged larger!
          bgcolor: '#fff',
          pb: 1,
        }}
      >
        <Box sx={{ textAlign: 'right', pb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            ↘ Drag bottom-right corner to resize vertically
          </Typography>
        </Box>
        <Box className="ag-theme-quartz" style={{ flex: 1, width: '100%' }}>
          <AgGridReact
            {...defaultGridOptions}
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            // 3. Prevention of cell text selection via mouse dragging
            enableCellTextSelection={false}
            // 8. Multi-sort support + 7. Maintain position after sorting
            alwaysMultiSort={false} // Uses default Shift to multi-sort
            maintainColumnOrder={true}
            // 11. Move headers to desired location after selection
            suppressMovableColumns={false} // Ensure moving is allowed
            // Auto Sum configuration events
            onGridReady={onGridReady}
            onCellValueChanged={onCellValueChanged}
            // highlight the total row differently
            getRowStyle={(params) => {
              if (params.node.rowPinned) {
                return {
                  fontWeight: 'bold',
                  backgroundColor: '#e2e8f0',
                  color: '#0F0F0F',
                };
              }
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
