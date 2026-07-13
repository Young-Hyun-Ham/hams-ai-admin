'use client';

import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';

// Material UI Imports
import { Box, Chip, Divider, IconButton, Typography } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';

// Internal Components
import type { ColDef } from 'ag-grid-community';

import GridPagination from '@/components/GridPagination/GridPagination';

// Types & Config
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { Option } from '@/lib/types/commonCode';
import { CodeChunk } from '@/lib/types/codeChunk';

interface CodeChunkTableProps {
  rowData: CodeChunk[];
  statusOptions: Option[];
  onOpenDetail: (row: CodeChunk) => void;
  totalCount: number;
  pagination: {
    page: number;
    pageSize: number;
  };
  onPaginationChange: (page: number, pageSize: number) => void;
}

/**
 * CodeChunkTable Component
 * Renders a data grid displaying code chunk information with custom status badges and action icons.
 */
export default function CodeChunkTable({
  rowData,
  statusOptions,
  onOpenDetail,
  totalCount,
  pagination,
  onPaginationChange,
}: CodeChunkTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<CodeChunk>>(null);

  /* ============================ Column Definitions ============================ */

  const columnDefs = useMemo<ColDef<CodeChunk>[]>(
    () => [
      {
        headerName: t('No.'),
        valueGetter: 'node.rowIndex + 1',
        flex: 0.3,
        minWidth: 70,
      },
      {
        field: 'strm_cd',
        headerName: t('Code Type'),
        flex: 0.7,
        minWidth: 100,
        cellRenderer: (params: any) => (
          <Chip
            label={params.value}
            size="small"
            sx={{
              minWidth: 70,
              height: 24,
              px: 0.5,
              fontWeight: 500,
              fontSize: 13,
              borderRadius: '999px',
              bgcolor: '#B9F6CA',
              color: '#000000DE',
              border: 'none',
              '& .MuiChip-label': { px: 1, lineHeight: '24px' },
            }}
          />
        ),
      },
      {
        field: 'ctgy_nm',
        headerName: t('Category'),
        flex: 1,
        minWidth: 200,
      },
      {
        field: 'tab_nm',
        headerName: t('Table'),
        flex: 1,
        minWidth: 180,
      },
      {
        field: 'cd_val_id',
        headerName: t('Code'),
        flex: 1,
        minWidth: 130,
      },
      {
        headerName: t('Chunk'),
        field: 'chnk_txt_val',
        flex: 2,
        minWidth: 240,
        cellRenderer: (params: any) => (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="body2" noWrap width="80%">
              {params.value}
            </Typography>
            <IconButton onClick={() => onOpenDetail(params.data)} size="small">
              <VisibilityIcon />
            </IconButton>
          </Box>
        ),
      },
      {
        field: 'chnk_sts_cd',
        headerName: t('Status'),
        flex: 1,
        minWidth: 50,
        cellRenderer: (params: any) => {
          const opt = statusOptions.find(
            (o) => o.value === params.value?.trim(),
          );
          return (
            <Chip
              label={opt?.label ?? params.value}
              size="small"
              sx={{
                minWidth: 70,
                height: 24,
                px: 0.5,
                fontWeight: 500,
                fontSize: 13,
                borderRadius: '999px',
                bgcolor: '#B9F6CA',
                color: '#000000DE',
                border: 'none',
                '& .MuiChip-label': { px: 1, lineHeight: '24px' },
              }}
            />
          );
        },
      },
      {
        field: 'lcl_cre_dt',
        headerName: t('Create Date'),
        type: 'dateColumn',
        flex: 1,
        minWidth: 50,
      },
      {
        field: 'lcl_upd_dt',
        headerName: t('Update Date'),
        type: 'dateColumn',
        flex: 1,
        minWidth: 50,
      },
    ],
    [t, statusOptions, onOpenDetail],
  );

  /* ============================ Render ============================ */

  return (
    <Box height="100%" display="flex" flexDirection="column">
      <Divider />
      <AgGridReact<CodeChunk>
        {...defaultGridOptions}
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        pagination={false}
        context={{ highlightReadOnly: false }}
        getRowId={(p) => p.data.cd_chnk_id}
        noRowsOverlayComponentParams={{
          message: t('No Code Chunk Rows'),
        }}
      />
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
