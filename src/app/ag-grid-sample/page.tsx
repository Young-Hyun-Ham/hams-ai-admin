'use client';

import React, {
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {
  Box,
  Button,
  IconButton,
  Portal,
  Chip,
  Stack,
  Typography,
  Paper,
  ListItem,
  ListItemText,
  GlobalStyles,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ColGroupDef,
  GridOptions,
  ICellRendererParams,
  ValueFormatterParams,
  FullRowEditValidationParams,
  RowClassParams,
  IsFullWidthRowParams,
  RowNode,
  IsRowPinned,
  RowStyle,
} from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

// Icons
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

// Custom Components (Mock)
import InputWithLabel from '@/components/common/Input';
import { columnTypes, defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { OptionType } from '@/components/grid/MultiSelect';

// Date range picker (step 1)
import DateRangePicker from '@/components/common/DateRangePicker';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import SectionArea from '@/components/common/SectionArea';
// --- TYPES & MOCK DATA HELPERS ---
interface UserData {
  id: string;
  usr_nm: string;
  age?: number | 0;
  role: string;
  join_date: string;
  join_date2: Date;
  salary: number;
  description: string;
  is_active: boolean;
  isFullWidth?: boolean;
  work_mode: string;
  valid_from: string;
  valid_to: string;
  tags: OptionType[];
  rng_min: number | 0;
  rng_max: number | 0;
}

const MOCK_OPTIONS: OptionType[] = [
  // Nhóm màu xanh (Giống trong ảnh của bạn)
  { id: '1101', label: '1101', color: '#BBDEFB' }, // Blue 100
  { id: '1102', label: '1102', color: '#90CAF9' }, // Blue 200
  { id: '1103', label: '1103', color: '#64B5F6' }, // Blue 300

  // Nhóm màu xám/trắng (Mặc định)
  { id: '0021', label: '0021', color: '#F5F5F5' }, // Grey 100
  { id: '8899', label: '8899', color: '#EEEEEE' }, // Grey 200
  { id: '9000', label: '9000', color: '#FFFFFF' }, // White

  // Nhóm trạng thái (Màu highlight khác)
  { id: 'urgent', label: 'URGENT', color: '#FFCDD2' }, // Red (Cấp bách)
  { id: 'done', label: 'DONE', color: '#C8E6C9' }, // Green (Hoàn thành)
  { id: 'pending', label: 'PENDING', color: '#FFF9C4' }, // Yellow (Chờ)

  // Các mã khác để test scroll
  { id: 'A001', label: 'Warehouse A', color: '#E1BEE7' },
  { id: 'B002', label: 'Warehouse B', color: '#D1C4E9' },
  { id: 'C003', label: 'Logistics', color: '#B2EBF2' },
  { id: 'D004', label: 'Shipping', color: '#FFCCBC' },
];

const ROLES = ['Admin', 'User', 'Manager', 'Developer', 'Tester'];

const generateDummyData = (count: number): UserData[] => {
  const data: UserData[] = [];
  for (let i = 1; i <= count; i++) {
    if (i % 5 === 0) {
      data.push({
        id: `REPORT_${i}`,
        usr_nm: `Summary Report Section ${i / 10}`,
        age: 0,
        role: '',
        join_date: '',
        join_date2: new Date(Date.now()),
        salary: 0,
        description: `This is Full Width (summary for section ${i}).`,
        is_active: true,
        isFullWidth: true,
        work_mode: '',
        valid_from: '',
        valid_to: '',
        tags: [MOCK_OPTIONS[0], MOCK_OPTIONS[1]],
        rng_min: Math.floor(Math.random() * (60 - 20) + 1),
        rng_max: Math.floor(Math.random() * (60 - 20) + 20),
      });
    }
    data.push({
      id: `USER_${i.toString().padStart(3, '0')}`,
      usr_nm: `Employee Name ${i}`,
      age: Math.floor(Math.random() * (60 - 20) + 20),
      role: ROLES[Math.floor(Math.random() * ROLES.length)],
      join_date: new Date(
        Date.now() - Math.floor(Math.random() * 10000000000),
      ).toISOString(),
      join_date2: new Date(
        Date.now() - Math.floor(Math.random() * 10000000000),
      ),
      salary: Math.floor(Math.random() * (5000 - 1000) + 1000) * 1000,
      description: `This is a long description for user ${i}.`,
      is_active: Math.random() > 0.5,
      isFullWidth: false,
      work_mode: Math.random() > 0.5 ? 'Remote' : 'Office',
      valid_from: '2023-12-01',
      valid_to: '2023-12-31',
      tags: [MOCK_OPTIONS[0], MOCK_OPTIONS[1]],
      rng_min: Math.floor(Math.random() * (60 - 20) + 1),
      rng_max: Math.floor(Math.random() * (60 - 20) + 20),
    });
  }
  return data;
};

// --- EXTERNAL RENDERERS ---
const FullWidthCellRenderer = (params: ICellRendererParams) => (
  <Paper
    elevation={0}
    sx={{
      width: '100%',
      height: '100%',
      bgcolor: '#e3f2fd',
      display: 'flex',
      alignItems: 'center',
      px: 2,
      border: '1px dashed #2196f3',
    }}
  >
    <DragIndicatorIcon color="primary" sx={{ mr: 1 }} />
    <Typography
      variant="subtitle2"
      color="primary"
      sx={{ fontWeight: 'bold', mr: 2 }}
    >
      {params.data.usr_nm}:
    </Typography>
    <Typography variant="body2">{params.data.description}</Typography>
  </Paper>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function UsersManagementPage() {
  const { t } = useTranslation();

  // --------------------------------------------------------------------------
  // 1. STATE & REFS
  // --------------------------------------------------------------------------
  const [loading, setLoading] = useState(false);
  const [rowData, setRowData] = useState<UserData[]>([]);
  const [originalData, setOriginalData] = useState<UserData[]>([]);

  // Drag & Drop specific states
  const [leftRowData, setLeftRowData] = useState<UserData[]>([]);
  const [rightRowData, setRightRowData] = useState<UserData[]>([]);
  const [domDroppedItems, setDomDroppedItems] = useState<UserData[]>([]);
  const [leftApi, setLeftApi] = useState<any>(null);
  const [rightApi, setRightApi] = useState<any>(null);

  const gridRef = useRef<AgGridReact>(null);

  // Form setup
  // const useYnOptions = useMemo(
  //   () => [
  //     { value: 'all', label: t('All', { defaultValue: 'All' }) },
  //     { value: 'Y', label: t('yes', { defaultValue: 'Yes' }) },
  //     { value: 'N', label: t('No', { defaultValue: 'No' }) },
  //   ],
  //   [t],
  // );

  const useStatusOptions = useMemo(
    () => [
      {
        value: 'Y',
        label: t('Active'),
        chipColor: {
          bg: '#B9F6CA',
          color: '#000',
        },
      },
      {
        value: 'N',
        label: t('Inactive'),
        chipColor: {
          bg: '#FECDD2',
          color: '#D32F2F',
        },
      },
    ],
    [t],
  );

  const useHttpOptions = useMemo(
    () => [
      {
        value: '200',
        label: t('Success'),
        code: '200',
        chipColor: {
          bg: '#B9F6CA',
          color: '#000',
        },
      },
      {
        value: '400',
        label: t('Bad Request'),
        code: '400',
        chipColor: {
          bg: '#FECDD2',
          color: '#D32F2F',
        },
      },
      {
        value: '401',
        label: t('Authentication Failed'),
        code: '401',
        chipColor: {
          bg: '#FECDD2',
          color: '#D32F2F',
        },
      },
      {
        value: '404',
        label: t('Not Found'),
        code: '404',
        chipColor: {
          bg: '#FECDD2',
          color: '#D32F2F',
        },
      },
      {
        value: '500',
        label: t('Server Error'),
        code: '500',
        chipColor: {
          bg: '#FECDD2',
          color: '#D32F2F',
        },
      },
    ],
    [t],
  );

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      usr_id: '',
      usr_nm: '',
      use_yn: 'all',
      stream: 'all',
      module: 'all',
      status: 'Y',
      http: '200,400',
    },
  });

  // --------------------------------------------------------------------------
  // 2. DATA HANDLERS (Fetch, Filter, Clear)
  // --------------------------------------------------------------------------
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const dummy = generateDummyData(20);
      setRowData(dummy);
      setOriginalData(dummy);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Date range picker (step 2)
  const [dateRange, setDateRange] = useState<{
    start: Date | null;
    end: Date | null;
  }>({
    start: null,
    end: null,
  });

  useEffect(() => {
    setDateRange({
      start: new Date(),
      end: new Date(new Date().setDate(new Date().getDate() + 3)),
    });
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Init Drag & Drop Data
  useEffect(() => {
    const leftData = generateDummyData(10).map((d) => ({
      ...d,
      id: `L_${d.id}`,
      usr_nm: `[LEFT] ${d.usr_nm}`,
    }));
    const rightData = generateDummyData(10).map((d) => ({
      ...d,
      id: `R_${d.id}`,
      usr_nm: `[RIGHT] ${d.usr_nm}`,
    }));
    setLeftRowData(leftData);
    setRightRowData(rightData);
  }, []);

  const onSubmit = (data: any) => {
    setLoading(true);
    setTimeout(() => {
      let filtered = [...originalData];
      if (data.usr_id)
        filtered = filtered.filter((item) =>
          item.id.toLowerCase().includes(data.usr_id.toLowerCase()),
        );
      if (data.usr_nm)
        filtered = filtered.filter((item) =>
          item.usr_nm.toLowerCase().includes(data.usr_nm.toLowerCase()),
        );
      if (data.use_yn !== 'all') {
        const isActive = data.use_yn === 'Y';
        filtered = filtered.filter((item) => item.is_active === isActive);
      }
      setRowData(filtered);
      setLoading(false);
    }, 300);
  };

  const handleClear = () => {
    setValue('usr_id', '');
    setValue('usr_nm', '');
    setValue('use_yn', 'all');
    setRowData(originalData);
    if (gridRef.current?.api)
      gridRef.current.api.setGridOption('quickFilterText', '');
  };

  const onFilterTextBoxChanged = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      gridRef.current!.api.setGridOption('quickFilterText', e.target.value);
    },
    [],
  );

  const handleSaveAction = () => {
    alert(
      `Saved ${rowData.length} records. (Check console logs for drag order)`,
    );
    console.log('Current Grid Data Order:', rowData);
  };

  const handleExportCsv = useCallback(() => {
    if (gridRef.current && gridRef.current.api) {
      gridRef.current.api.exportDataAsCsv({
        fileName: 'users_data_export.csv',
        columnSeparator: ',',
        suppressQuotes: false,
      });
    }
  }, []);

  const getRowId = useCallback((params: any) => params.data.id, []);

  // --------------------------------------------------------------------------
  // 3. AG GRID CONFIGURATION (Defs, Options, Styling)
  // --------------------------------------------------------------------------
  // Common Column Defs
  const columnDefs: ColDef<UserData>[] = useMemo(
    () => [
      {
        headerName: '# Lock Pos',
        width: 150,
        pinned: 'left',
        checkboxSelection: true,
        headerCheckboxSelection: true,
        lockPosition: true,
      },
      {
        field: 'id',
        headerName: 'ID',
        width: 150,
        pinned: 'left',
        sortable: true,
        filter: 'agTextColumnFilter',
        headerStyle: (params) => ({
          color: 'white',
          backgroundColor: '#c8eef7',
        }),
      },
      {
        field: 'usr_nm',
        headerName: 'Name',
        width: 280,
        editable: true,
        // cellEditor: 'agTextCellEditor',
        type: 'simpleEditor', // Gọi type mới
        filter: 'agTextColumnFilter',
      },
      {
        field: 'role',
        headerName: 'Role',
        width: 250,
        editable: true,
        type: 'selectColumn',
        cellEditorParams: { values: ROLES },
        cellRenderer: (params: ICellRendererParams) => (
          <Chip label={params.value} size="small" variant="outlined" />
        ),
      },
      {
        field: 'age',
        headerName: 'Age (>=0 AND <= 100)',
        width: 200,
        editable: true,
        type: 'numberColumn',
        cellEditor: 'agNumberCellEditor',
        cellEditorParams: {
          min: 0,
          max: 100,
        },
      },
      {
        field: 'salary',
        headerName: 'Salary',
        width: 230,
        editable: true,
        type: 'currencyColumn',
        cellEditor: 'agNumberCellEditor',
      },
      {
        field: 'join_date',
        headerName: 'Date',
        width: 240,
        editable: true,
        type: 'dateColumn',
        cellEditor: 'agDateCellEditor',
      },
      {
        field: 'is_active',
        headerName: 'Active',
        width: 150,
        editable: true,
        type: 'checkboxColumn',
      },
      {
        field: 'work_mode',
        headerName: 'Work Mode',
        type: 'radioColumn',
        cellRendererParams: {
          values: ['Remote', 'Office'],
        },
      },
      {
        headerName: 'Tags (Multi Select)',
        field: 'tags',
        type: 'multiSelectColumn', // Gọi type mới
        cellEditorParams: {
          // Truyền list options vào đây
          options: MOCK_OPTIONS,
        },
      },
      {
        field: 'description',
        headerName: 'Description',
        width: 400,
        editable: true,
        cellEditor: 'agLargeTextCellEditor',
        cellEditorPopup: true,
        cellEditorParams: { maxLength: 200, rows: 5, cols: 50 },
      },
      {
        headerName: 'Range',
        width: 100,
        colId: 'range',
        field: 'range' as any,
        type: 'range',
        valueGetter: (params) => {
          if (!params.data) return null;
          return {
            from_val: params.data.rng_min,
            to_val: params.data.rng_max,
          };
        },
        valueSetter: (params) => {
          if (!params.data) return false;
          params.data.rng_min = params.newValue?.from_val;
          params.data.rng_max = params.newValue?.to_val;
          return true;
        },
      },
      {
        headerName: 'Actions',
        pinned: 'right',
        width: 200,
        sortable: false,
        filter: false,
        cellRenderer: (params: ICellRendererParams) => (
          <Stack direction="row" spacing={1} alignItems="center" height="100%">
            <IconButton size="small" onClick={() => console.log(params.data)}>
              <EditIcon fontSize="small" color="primary" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => alert(`Delete ${params.data.id}`)}
            >
              <DeleteIcon fontSize="small" color="error" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [],
  );

  const columnDefs2: (ColDef<UserData> | ColGroupDef<UserData>)[] = useMemo(
    () => [
      {
        headerName: '# Lock Pos',
        width: 150,
        pinned: 'left',
        checkboxSelection: true,
        headerCheckboxSelection: true,
        lockPosition: true,
        rowDrag: true,
      },
      {
        headerName: 'Basic Information',
        marryChildren: true,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        children: [
          {
            field: 'id',
            headerName: 'ID',
            width: 150,
            sortable: true,
            filter: 'agTextColumnFilter',
            columnGroupShow: 'closed',
            headerStyle: (params) => {
              return {
                color: 'white',
                backgroundColor: '#c8eef7',
              };
            },
          },
          {
            field: 'usr_nm',
            headerName: 'Name (Text)',
            width: 280,
            editable: true,
            columnGroupShow: 'open',
            cellEditor: 'agTextCellEditor',
            filter: 'agTextColumnFilter',
          },
          {
            field: 'role',
            headerName: 'Role (Selectbox)',
            width: 250,
            editable: true,
            columnGroupShow: 'open',
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: { values: ROLES },
            cellRenderer: (params: ICellRendererParams) => (
              <Chip label={params.value} size="small" variant="outlined" />
            ),
          },
        ],
      },
      {
        headerName: 'Statistics',
        children: [
          {
            field: 'age',
            headerName: 'Age (Num)',
            width: 200,
            editable: true,
            cellEditor: 'agNumberCellEditor',
          },
          {
            field: 'salary',
            headerName: 'Salary (Currency)',
            width: 230,
            editable: true,
            cellEditor: 'agNumberCellEditor',
            valueFormatter: (params: ValueFormatterParams) =>
              params.value ? '$' + params.value.toLocaleString() : '',
          },
        ],
      },
      {
        headerName: 'Status & Other',
        children: [
          {
            field: 'join_date2',
            headerName: 'Date',
            width: 240,
            editable: true,
            cellEditor: 'agDateCellEditor',
            cellDataType: 'dateTime',
          },
          {
            field: 'is_active',
            headerName: 'Active (Boolean)',
            width: 210,
            editable: true,
            cellRenderer: (params: ICellRendererParams) => (
              <span
                style={{
                  color: params.value ? 'green' : 'red',
                  fontWeight: 'bold',
                }}
              >
                {params.value ? 'ACTIVE' : 'INACTIVE'}
              </span>
            ),
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: { values: [true, false] },
          },
        ],
      },
      {
        field: 'description',
        headerName: 'Description',
        width: 400,
        editable: true,
        cellEditor: 'agLargeTextCellEditor',
        cellEditorPopup: true,
        cellEditorParams: { maxLength: 200, rows: 5, cols: 50 },
      },
      {
        headerName: 'Actions (Custom Component)',
        pinned: 'right',
        width: 200,
        sortable: false,
        filter: false,
        cellRenderer: (params: ICellRendererParams) => (
          <Stack direction="row" spacing={1} alignItems="center" height="100%">
            <IconButton
              size="small"
              onClick={() => alert(`Edit ${params.data.usr_nm}`)}
            >
              <EditIcon fontSize="small" color="primary" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => alert(`Delete ${params.data.id}`)}
            >
              <DeleteIcon fontSize="small" color="error" />
            </IconButton>
          </Stack>
        ),
      },
    ],
    [],
  );

  // Row Rules
  const isFullWidthRow = useCallback(
    (params: IsFullWidthRowParams) => params.rowNode.data?.isFullWidth === true,
    [],
  );

  const isRowPinned: IsRowPinned<UserData> = useCallback(
    (params) =>
      params.data?.id == null || params.data?.id == 'USER_001' ? 'top' : null,
    [],
  );

  const getRowStyle = useCallback(
    (params: RowClassParams<UserData>): RowStyle | undefined =>
      params.data?.id == null || params.data?.role == 'Manager'
        ? { backgroundColor: '#aef5e1' }
        : undefined,
    [],
  );

  const getRowHeight = useCallback(
    (params: any) => (params.data?.isFullWidth ? 60 : 42),
    [],
  );

  // Validation Logic
  const getFullRowEditValidationErrors = useCallback(
    (params: FullRowEditValidationParams) => {
      const { editorsState } = params;
      const values = Object.fromEntries(
        editorsState.map(({ colId, newValue }) => [colId, newValue]),
      );
      if (
        (parseFloat(values['age']) < 30 ||
          values['join_date'] >= new Date('2020-01-01')) &&
        values['role'] == 'Manager'
      ) {
        return [`Manager's age must be > 30 and Join Date > 2020`];
      }
      return null;
    },
    [],
  );

  // --- Grid Options ---
  const commonGridOptions: GridOptions = {
    ...defaultGridOptions,
    columnTypes: columnTypes,
    defaultColDef: {
      resizable: true,
      sortable: true,
      filter: true,
      minWidth: 100,
    },
    animateRows: true,
    getRowHeight,
  };

  const grid1Options: GridOptions = {
    ...commonGridOptions,
    pagination: true,
    getRowId,
    paginationPageSize: 20,
    singleClickEdit: true,
    rowSelection: 'single',
    isFullWidthRow,
    fullWidthCellRenderer: FullWidthCellRenderer,
    isRowPinned: isRowPinned,
  };

  const grid2Options: GridOptions = {
    ...commonGridOptions,
    pagination: false,
    getRowId,
    rowDragManaged: true,
    rowSelection: 'multiple',
    editType: 'fullRow',
    enterNavigatesVertically: true,
    enterNavigatesVerticallyAfterEdit: true,
    isFullWidthRow,
    fullWidthCellRenderer: FullWidthCellRenderer,
    getFullRowEditValidationErrors,
  };

  // --------------------------------------------------------------------------
  // 4. DRAG & DROP LOGIC (Inter-Grid & DOM)
  // --------------------------------------------------------------------------
  // Definitions for D&D Grids
  const dragGridColDefs: ColDef<UserData>[] = useMemo(
    () => [
      {
        field: 'id',
        headerName: 'ID',
        width: 100,
        pinned: 'left',
        rowDrag: true,
      },
      { field: 'usr_nm', headerName: 'Name', flex: 1 },
      { field: 'role', headerName: 'Role', width: 120 },
    ],
    [],
  );

  const dragGridOptions: GridOptions = useMemo(
    () => ({
      ...defaultGridOptions,
      getRowHeight: () => 45,
      rowDragManaged: true,
      animateRows: true,
      pagination: false,
      rowSelection: 'multiple',
      suppressClickEdit: true,
    }),
    [],
  );

  // Custom DOM Drop Zone Creator
  const createDomDropZone = useCallback((api: any) => {
    const dropZoneId = 'dom-external-drop';
    const getEl = () => document.getElementById(dropZoneId);

    return {
      getContainer: getEl,
      onDragEnter: () => {
        getEl()!.style.border = '2px dashed green';
        getEl()!.style.backgroundColor = '#e8f5e9';
      },
      onDragLeave: () => {
        getEl()!.style.border = 'none';
        getEl()!.style.backgroundColor = '#fff8e1';
      },
      onDragStop: (params: any) => {
        const el = getEl();
        if (el) {
          el.style.border = 'none';
          el.style.backgroundColor = '#fff8e1';
        }

        try {
          const droppedData = params.nodes.map((n: RowNode) => n.data);
          setDomDroppedItems((prev) => [...prev, ...droppedData]);
          api.applyTransaction({ remove: droppedData });
        } catch (err) {
          console.error(err);
        }
      },
    };
  }, []);

  // Connect Logic
  useEffect(() => {
    if (!leftApi || !rightApi) return;

    // Grid to Grid
    leftApi.addRowDropZone(rightApi.getRowDropZoneParams());
    rightApi.addRowDropZone(leftApi.getRowDropZoneParams());

    // Grid to DOM
    const leftDomZone = createDomDropZone(leftApi);
    const rightDomZone = createDomDropZone(rightApi);
    leftApi.addRowDropZone(leftDomZone);
    rightApi.addRowDropZone(rightDomZone);

    return () => {
      try {
        leftApi.removeRowDropZone(rightApi.getRowDropZoneParams());
        rightApi.removeRowDropZone(leftApi.getRowDropZoneParams());
        leftApi.removeRowDropZone(leftDomZone);
        rightApi.removeRowDropZone(rightDomZone);
      } catch (e) {
        console.error('Empty');
      }
    };
  }, [leftApi, rightApi, createDomDropZone]);

  // --------------------------------------------------------------------------
  // 5. RENDER
  // --------------------------------------------------------------------------
  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <GlobalStyles
        styles={{
          html: {
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
          },
          body: {
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
          },
        }}
      />
      <AppLoadingOverlay loading={loading} />

      {/* SEARCH AREA */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <InputWithLabel
          label={t('Quick filter')}
          size="small"
          placeholder="Quick Filter..."
          {...register('usr_id')}
          onInput={() => onFilterTextBoxChanged}
        />
        {/* Multi-select */}
        <CodeSubcodeGroup
          targetCode={'ICD00005'}
          register={register}
          watch={watch}
          setValue={setValue}
          codeProps={{
            isMulti: true,
            sx: { width: 160 },
            isDefaultEmpty: true,
          }}
          subcodeProps={{
            isMulti: true,
            sx: { width: 215 },
            isDefaultEmpty: true,
          }}
        />
        <MultiSelectWithLabel
          label={t('Status')}
          size="small"
          options={useStatusOptions}
          value={watch('status') ?? ''}
          isChip="Y"
          sx={{ minWidth: 160 }}
          {...register('status')}
        />
        <MultiSelectWithLabel
          label={t('HTTP Status')}
          size="small"
          options={useHttpOptions}
          value={watch('http') ?? ''}
          hasCode="Y"
          showLabelWithChip="N"
          isChip="Y"
          sx={{ minWidth: 160, width: 180 }}
          {...register('http')}
        />
        {/* Date range picker (step 3) */}
        <DateRangePicker
          label="Duration"
          value={dateRange}
          onChange={(newRange) => {
            setDateRange(newRange);
          }}
        />
      </SearchArea>

      {/* MAIN GRID LAYOUT */}
      <SectionArea>
        {/* GRID 1 */}
        <Box sx={{ width: '100%', minWidth: 0 }}>
          <Typography variant="h6" color="primary" gutterBottom>
            Feature: Pinned Column & Row
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            - Multiple column sorting is for the user to hold down{' '}
            <b>⇧ Shift</b> while clicking the column header
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            - Press <b>Tab</b> to edit next cell
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            - Styling column header and row & custom cell component
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            - Custom Type cannot apply with column group
          </Typography>
          <div
            className="ag-theme-alpine"
            style={{ width: '100%', height: 400 }}
          >
            <AgGridReact
              ref={gridRef}
              key="grid-1"
              {...grid1Options}
              rowData={rowData}
              columnDefs={columnDefs}
              getRowStyle={getRowStyle}
            />
          </div>
        </Box>

        {/* GRID 2 */}
        <Box sx={{ width: '100%', minWidth: 0 }}>
          <Typography variant="h6" color="primary" gutterBottom>
            Feature: Full Row Edit & Validation
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            - Allow moving row (Not allow pagination with moving row)
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            - Full row validation
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            - Filter & Grouping Column
          </Typography>
          <div
            className="ag-theme-alpine"
            style={{ width: '100%', height: 400 }}
          >
            <AgGridReact
              key="grid-2"
              {...grid2Options}
              rowData={rowData}
              columnDefs={columnDefs2}
            />
          </div>
        </Box>

        {/* DRAG & DROP SECTION */}
        <Box borderTop={1} borderColor="#ccc" pt={4}>
          <Typography variant="h6" color="primary" gutterBottom>
            Feature: Drag & Drop Rows Between Grids & DOM
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Drag a row from the <b>Blue Grid</b> to the <b>Orange Grid</b> (or
            vice versa) using the handle icon on the ID column.
          </Typography>
          <Stack
            direction="row"
            spacing={3}
            sx={{ height: 400, width: '100%' }}
          >
            {/* Left Source */}
            <Paper
              elevation={3}
              sx={{
                flex: 1,
                height: '100%',
                borderTop: '4px solid #1976d2',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box p={1} bgcolor="#e3f2fd">
                <Typography variant="subtitle2" fontWeight="bold">
                  Source A
                </Typography>
              </Box>
              <div
                className="ag-theme-alpine"
                style={{ width: '100%', flex: 1 }}
              >
                <AgGridReact
                  gridOptions={dragGridOptions}
                  columnDefs={dragGridColDefs}
                  rowData={leftRowData}
                  getRowId={getRowId}
                  onGridReady={(p) => setLeftApi(p.api)}
                />
              </div>
            </Paper>
            {/* Icon Middle */}
            <Box display="flex" flexDirection="column" justifyContent="center">
              <DragIndicatorIcon sx={{ transform: 'rotate(90deg)' }} />
              <Typography variant="caption">Transfer</Typography>
            </Box>
            {/* Right Source */}
            <Paper
              elevation={3}
              sx={{
                flex: 1,
                height: '100%',
                borderTop: '4px solid #ed6c02',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box p={1} bgcolor="#fff3e0">
                <Typography variant="subtitle2" fontWeight="bold">
                  Source B
                </Typography>
              </Box>
              <div
                className="ag-theme-alpine"
                style={{ width: '100%', flex: 1 }}
              >
                <AgGridReact
                  gridOptions={dragGridOptions}
                  columnDefs={dragGridColDefs}
                  rowData={rightRowData}
                  getRowId={getRowId}
                  onGridReady={(p) => setRightApi(p.api)}
                />
              </div>
            </Paper>
          </Stack>
        </Box>

        {/* DOM DROP TARGET */}
        <Box borderTop={1} borderColor="#ccc" pt={2}>
          <Typography variant="h6" color="primary">
            External DOM Drop Zone
          </Typography>
          <Box mt={2}>
            <Paper
              id="dom-external-drop"
              elevation={2}
              sx={{
                height: 160,
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#fff8e1',
                overflow: 'auto',
              }}
            >
              <Box p={1}>
                <Typography variant="body2" fontWeight="bold">
                  Drop items here...
                </Typography>
              </Box>
              <Box sx={{ px: 1, pb: 1 }}>
                {domDroppedItems.map((d, idx) => (
                  <ListItem key={`${d.id}_${idx}`} disablePadding divider>
                    <ListItemText primary={d.usr_nm} secondary={d.id} />
                  </ListItem>
                ))}
              </Box>
            </Paper>
          </Box>
        </Box>
      </SectionArea>

      {/* FOOTER */}
      <Portal container={() => document.getElementById('knowledge-footer')}>
        <Box
          display={'flex'}
          justifyContent={'flex-end'}
          gap={1}
          bgcolor="white"
          px={2}
          py={1}
          borderTop={1}
          borderColor={'#ccc'}
        >
          <Button size="small" variant="outlined" onClick={handleExportCsv}>
            Export CSV
          </Button>

          <Button size="small" variant="contained" onClick={handleSaveAction}>
            {t('Save')}
          </Button>
        </Box>
      </Portal>
    </Box>
  );
}
