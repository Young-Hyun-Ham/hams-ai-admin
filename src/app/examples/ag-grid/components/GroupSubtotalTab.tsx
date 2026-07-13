import { useCallback, useMemo, useRef, useState } from 'react';
import { Box, Paper, Alert, AlertTitle } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

ModuleRegistry.registerModules([AllCommunityModule]);

// Raw Data Model
const INITIAL_DATA = [
  { id: '1', department: 'Engineering', role: 'Developer', salary: 120000 },
  { id: '2', department: 'Engineering', role: 'Manager', salary: 150000 },
  { id: '5', department: 'Engineering', role: 'QA', salary: 95000 },
  { id: '3', department: 'HR', role: 'Recruiter', salary: 80000 },
  { id: '6', department: 'HR', role: 'Manager', salary: 105000 },
  { id: '4', department: 'Sales', role: 'Executive', salary: 110000 },
  { id: '7', department: 'Sales', role: 'Associate', salary: 60000 },
];

export default function GroupSubtotalTab() {
  const gridRef = useRef<AgGridReact>(null);
  const [rawData, setRawData] = useState(INITIAL_DATA);

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {
      Engineering: false,
      HR: false,
      Sales: false,
    },
  );

  const toggleGroup = useCallback((dept: string) => {
    setExpandedGroups((prev) => ({ ...prev, [dept]: !prev[dept] }));
  }, []);

  // Function to process flat data into a pseudo-grouped array with subtotals inside the Header Row
  const computeGroupedData = (
    data: any[],
    expanded: Record<string, boolean>,
  ) => {
    const sortedData = [...data].sort((a, b) =>
      a.department.localeCompare(b.department),
    );

    // Group rows by department
    const grouped = sortedData.reduce(
      (acc, row) => {
        if (!acc[row.department]) acc[row.department] = [];
        acc[row.department].push(row);
        return acc;
      },
      {} as Record<string, any[]>,
    );

    const processed: any[] = [];
    let grandTotal = 0;

    Object.keys(grouped).forEach((dept) => {
      const rows = grouped[dept];
      const deptTotal = rows.reduce(
        (sum: any, r: any) => sum + (Number(r.salary) || 0),
        0,
      );
      grandTotal += deptTotal;

      // Default to expanded if not found in state
      const isExp = expanded[dept] ?? true;

      // 1. Group Header Row with Subtotals and Counts embedded
      processed.push({
        isHeader: true,
        id: `header_${dept}`,
        department: dept,
        role: '', // Can be empty or show aggregate labels
        count: rows.length,
        salary: deptTotal,
        expanded: isExp,
      });

      // 2. Child Rows (only if expanded)
      if (isExp) {
        rows.forEach((row: any) => {
          processed.push({ ...row, isNormal: true });
        });
      }
    });

    return { processed, grandTotal };
  };

  const { processed: processedRowData, grandTotal } = useMemo(
    () => computeGroupedData(rawData, expandedGroups),
    [rawData, expandedGroups],
  );

  const pinnedBottomRowData = useMemo(() => {
    return [
      {
        isGrandTotal: true,
        department: 'GRAND TOTAL',
        role: '',
        salary: grandTotal,
      },
    ];
  }, [grandTotal]);

  const columnDefs = useMemo<any[]>(
    () => [
      {
        headerName: '',
        valueGetter: 'node.rowIndex + 1',
        width: 60,
        suppressMenu: true,
        sortable: false,
        pinned: 'left',
        cellStyle: {
          textAlign: 'center',
          backgroundColor: '#f8fafc',
          color: '#64748b',
        },
      },
      {
        field: 'department',
        headerName: 'Department & Group',
        flex: 1.5,
        // Custom styling for the group/subtotal titles inside the department column
        cellStyle: (params: any) => {
          if (params.data?.isGrandTotal)
            return { fontWeight: 'bold', textAlign: 'right' };
          return {};
        },
        cellRenderer: (props: any) => {
          const { value, data, context } = props;
          if (!data) return null;

          if (data.isHeader) {
            return (
              <Box
                component={'div'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  fontWeight: 600,
                  color: '#0f172a',
                }}
                onClick={() =>
                  context &&
                  context.toggleGroup &&
                  context.toggleGroup(data.department)
                }
              >
                <span
                  style={{
                    marginRight: '8px',
                    fontSize: '10px',
                    paddingTop: '2px',
                  }}
                >
                  {data.expanded ? '▼' : '▶'}
                </span>
                {value}{' '}
                <span
                  style={{
                    color: '#64748b',
                    fontSize: '0.85em',
                    marginLeft: '6px',
                  }}
                >
                  ({data.count})
                </span>
              </Box>
            );
          }

          if (data.isGrandTotal) return value;

          // Indent normal records
          return <div style={{ paddingLeft: '24px' }}>{value}</div>;
        },
      },
      { field: 'role', headerName: 'Role', flex: 1 },
      {
        field: 'salary',
        headerName: 'Salary (Auto Subtotal)',
        flex: 1,
        editable: (params: any) => params.data?.isNormal, // Only normal records can be edited
        valueFormatter: (params: any) => {
          if (
            params.value === null ||
            params.value === undefined ||
            params.value === ''
          )
            return '';
          return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
          }).format(params.value);
        },
        cellStyle: (params: any) => {
          if (params.data?.isHeader || params.data?.isGrandTotal) {
            return {
              fontWeight: 'bold',
              backgroundColor: params.data?.isHeader
                ? '#f1f5f9'
                : 'transparent',
            };
          }
          return {};
        },
      },
    ],
    [],
  );

  // When salary edits occur on normal rows, we update the original Raw Data state
  // Which triggers a recalculation of the processedRowData and Subtotals!
  const onCellValueChanged = useCallback((params: any) => {
    if (params.data.isNormal && params.colDef.field === 'salary') {
      const updatedId = params.data.id;
      const newSalary = Number(params.newValue);

      setRawData((prev: any[]) =>
        prev.map((row: any) =>
          row.id === updatedId
            ? { ...row, salary: isNaN(newSalary) ? row.salary : newSalary }
            : row,
        ),
      );
    }
  }, []);

  const getRowStyle = (params: any) => {
    if (params.node.rowPinned === 'bottom') {
      return {
        backgroundColor: '#e2e8f0',
        fontWeight: 'bold',
        borderTop: '2px solid #94a3b8',
        color: '#0f172a',
      } as any;
    }
    if (params.node.data?.isHeader) {
      // Very light blue to distinguish group headers
      return {
        backgroundColor: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
      } as any;
    }
    return undefined;
  };

  return (
    <Box
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <Alert severity="success" sx={{ mb: 1 }}>
        <AlertTitle>
          Interactive Group Subtotals & Checkbox Selection (Community)
        </AlertTitle>
        This pseudo-grouping simulates AG Grid Enterprise row grouping by
        rendering aggregate inline totals within expandable Header rows. It also
        features standard <strong>checkbox multiple-selection</strong> and an
        index column similar to the requested design.
        <br />
        <br />
        <strong>Try it:</strong> Click the <code>▶</code> icons to expand
        groups, and freely select rows using checkboxes. Double-click the Salary
        of any worker to dynamically recalculate subtotals in real-time!
      </Alert>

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
            rowData={processedRowData}
            pinnedBottomRowData={pinnedBottomRowData}
            columnDefs={columnDefs}
            onCellValueChanged={onCellValueChanged}
            getRowStyle={getRowStyle}
            rowSelection={{
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
            }}
            context={{ toggleGroup }}
            animateRows={true}
            getRowId={(params) => params.data.id}
            defaultColDef={{ resizable: true }}
          />
        </Box>
      </Paper>
    </Box>
  );
}
