'use client';

/* React +───+ */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/* AG Grid +───+ */
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  GridApi,
  GridOptions,
  ICellRendererParams,
  ValueGetterParams,
  CellClassParams,
} from 'ag-grid-community';
import { Box, Typography, Divider, Chip } from '@mui/material';

import { METRIC_DEFINITIONS, SCORE_COLORS, getScoreLevel } from './metrics';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { GridPagination } from '@/components/GridPagination/GridPagination';

/* MUI +───+ */

/* Internal Components +───+*/

/* Types +───+ */
import { Evaluation } from '@/lib/types/evaluation';

/* +───+ Props +───+ */
interface EvaluationListProps {
  rowData: Evaluation[];
  onRowSelected: (evaluation: Evaluation | null, api: GridApi) => void;
  gridRef: React.RefObject<AgGridReact<Evaluation> | null>;
  totalCount: number;
  pagination: {
    page: number;
    pageSize: number;
  };
  onPaginationChange: (page: number, pageSize: number) => void;
}

/*  +───+ Component +───+ */
export default function EvaluationList({
  rowData,
  onRowSelected,
  gridRef,
  totalCount,
  pagination,
  onPaginationChange,
}: EvaluationListProps) {
  /* +───+ States +───+ */
  const { t } = useTranslation();

  /* +───+ Hooks +───+ */
  const baseColumns = useMemo<ColDef<Evaluation>[]>(
    () => [
      {
        field: 'eval_case_quest_cntn',
        headerName: t('Question Information'),
        minWidth: 350,
        flex: 1,
        sortable: true,
        editable: false,
      },
      {
        field: 'eval_oa_sc',
        headerName: t('Overall'),
        type: 'numberColumn',
        minWidth: 50,
        flex: 1,
        sortable: true,
        editable: false,
        cellRenderer: (params: ICellRendererParams) => {
          const value = params.value;
          const level = getScoreLevel(value, false);
          const colors = SCORE_COLORS[level];
          return (
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Chip
                label={value}
                size="small"
                sx={{
                  minWidth: 70,
                  height: 24,
                  px: 0.5,
                  fontWeight: 500,
                  fontSize: 13,
                  // Keeping 999px for capsule as per image.
                  borderRadius: '999px',
                  bgcolor: colors.text,
                  color: colors.bg,
                  border: 'none',
                  '& .MuiChip-label': {
                    px: 1,
                    display: 'block', // Fix for flex centering issues sometimes
                    lineHeight: '24px', // Match height for vertical centering
                  },
                }}
              />
            </Box>
          );
        },
      },
    ],
    [t],
  );

  const metricColumns = METRIC_DEFINITIONS.map((dataMetric) => ({
    headerName: dataMetric.label,
    type: 'numberColumn',
    minWidth: 50,
    flex: 1,
    sortable: true,
    valueGetter: (params: ValueGetterParams<Evaluation>) =>
      params.data?.metrics?.[dataMetric.key] ?? null,
    cellStyle: (params: CellClassParams<Evaluation>) => {
      const value = params.value;
      if (value == null) return undefined;

      const level = getScoreLevel(value, dataMetric.invert);
      const colors = SCORE_COLORS[level];

      return {
        color: colors.text,
        fontWeight: 'bold',
        textAlign: 'center',
      };
    },
  }));

  const trailingCols: ColDef<Evaluation>[] = [
    {
      field: 'eval_exec_snro_nm',
      headerName: t('Flow/Scenario'),
      minWidth: 250,
      flex: 1,
      sortable: true,
      editable: false,
    },
    {
      field: 'eval_exec_dt',
      headerName: t('Date/Time'),
      type: 'dateTimeColumn',
      minWidth: 180,
      flex: 1,
      sortable: true,
      editable: false,
    },
  ];

  const columnDefs = [...baseColumns, ...metricColumns, ...trailingCols];

  /* +───+ Grid Options +───+ */
  const gridOptions: GridOptions<Evaluation> = useMemo(
    () => ({
      ...defaultGridOptions,
      columnDefs,
      rowData,
      pagination: false,
      onRowDoubleClicked: (event) => {
        onRowSelected(event.data ?? null, event.api);
      },
      context: { highlightReadOnly: false },
      getRowId: (params) => params.data.eval_exec_id,
      animateRows: true,
      noRowsOverlayComponentParams: {
        message: t('No data to display'),
      },
    }),
    [columnDefs, rowData, t],
  );

  /* +───+ Render +───+ */
  return (
    <Box height="100%" display="flex" flexDirection="column">
      {/* Header */}
      <Box
        px={1.5}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Evaluations')}
          <Box component="span">({totalCount})</Box>
        </Typography>
      </Box>

      {/* Grid */}
      <Divider />
      <AgGridReact<Evaluation> ref={gridRef} {...gridOptions} />
      <GridPagination
        currentPage={pagination.page}
        totalCount={totalCount}
        pageSize={pagination.pageSize}
        pageSizeOptions={[50, 100, 200, 500]}
        onPaginationChange={onPaginationChange}
      />
    </Box>
  );
}
