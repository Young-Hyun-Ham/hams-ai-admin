'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  ICellRendererParams,
  SelectionChangedEvent,
} from 'ag-grid-community';
import { Box, Button, Chip, Divider, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import UploadFileIcon from '@mui/icons-material/UploadFile';

import LanguageSettingDialog from './LanguageSettingsModal';
import ExcelUploadDialog from './ExcelUploadDialog';

import { COLORS } from '@/lib/theme';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { SettingsIcon } from '@/app/builder/components/icons/Icons';
import { GridPagination } from '@/components/GridPagination/GridPagination';

/* ============================== Types ============================== */

export type KeyItem = {
  id: string;
  status: string;
  keyName: string;
  languages_summary: string;
  lastModified: string;
  [key: string]: any;
};

interface KeyTableProps {
  gridRef: React.RefObject<AgGridReact<KeyItem> | null>;
  rowData: KeyItem[];
  selectedLanguageCodes: string[];
  totalCount: number;
  pagination: {
    page: number;
    pageSize: number;
  };
  onPaginationChange: (page: number, pageSize: number) => void;
  onRowSelected: (data: KeyItem | null) => void;
  onDelete: (row: KeyItem) => void;
  onAddKey: () => void;
  onExcelImport: (rows: KeyItem[]) => void;
}

/* ============================== Component ============================== */
/**
 * KeyTable
 * Displays translation keys in a data grid with pagination and actions.
 */
export default function KeyTable({
  gridRef,
  rowData,
  selectedLanguageCodes,
  totalCount,
  pagination,
  onPaginationChange,
  onRowSelected,
  onDelete,
  onAddKey,
  onExcelImport,
}: KeyTableProps) {
  const { t } = useTranslation();

  const [openLangSetting, setOpenLangSetting] = useState(false);
  const [openUpload, setOpenUpload] = useState(false);

  /* ============================== Column Definitions ============================== */
  const columnDefs = useMemo<ColDef[]>(() => {
    const fixedColumns: ColDef[] = [
      {
        field: 'status',
        headerName: t('Status'),
        flex: 0.5,
        minWidth: 110,
        width: 110,
        pinned: 'left',
        filter: false,
        cellRenderer: (params: ICellRendererParams) => {
          const isSaved = params.value === 'Saved';

          return (
            <Chip
              label={isSaved ? t('Saved') : t('Draft')}
              size="small"
              sx={{
                fontWeight: 600,
                minWidth: '70px',
                bgcolor: isSaved ? COLORS.grey[300] : COLORS.cyan[100],
                color: isSaved ? COLORS.text.disabled : COLORS.success.dark,
                borderRadius: '12px',
                height: '24px',
                fontSize: '0.75rem',
              }}
            />
          );
        },
      },
      {
        field: 'keyName',
        headerName: t('Key Name'),
        flex: 1,
        minWidth: 100,
        filter: false,
      },
      {
        field: 'languages_summary',
        headerName: t('Language'),
        flex: 1,
        minWidth: 200,
        filter: false,
      },
      {
        field: 'lastModified',
        headerName: t('Last Modified'),
        flex: 0.5,
        minWidth: 200,
        filter: false,
        type: 'dateColumn',
        cellEditor: 'agDateCellEditor',
      },
      {
        headerName: t('Delete'),
        type: 'deleteIcon',
        minWidth: 80,
        width: 80,
        filter: false,
        cellRendererParams: {
          onDelete: (data: any) => onDelete(data),
        },
      },
    ];

    const dynamicColumns: ColDef[] = selectedLanguageCodes.map((code) => ({
      field: code,
      headerName: code.toUpperCase(),
      hide: true,
    }));

    return [...fixedColumns, ...dynamicColumns];
  }, [selectedLanguageCodes, onDelete, t]);

  /* ============================== Grid Handlers ============================== */
  const onSelectionChanged = useCallback(
    (event: SelectionChangedEvent) => {
      const selectedNodes = event.api.getSelectedNodes();
      onRowSelected(selectedNodes.length ? selectedNodes[0].data : null);
    },
    [onRowSelected],
  );

  const getRowId = useCallback((params: any) => params.data.id, []);

  /* ============================== Render ============================== */
  return (
    <Box height="100%" display="flex" flexDirection="column">
      <Box
        px={1}
        py={1}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Main Keys')}
          <Box component="span">({totalCount})</Box>
        </Typography>

        <Box display="flex" gap={1}>
          <Button
            variant="text"
            size="small"
            sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
            startIcon={<SettingsIcon />}
            onClick={() => setOpenLangSetting(true)}
          >
            {t('LANGUAGE SETTING')}
          </Button>

          <Button
            variant="text"
            size="small"
            sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
            startIcon={<UploadFileIcon />}
            onClick={() => setOpenUpload(true)}
          >
            {t('EXCEL UPLOAD')}
          </Button>

          <Button
            variant="text"
            size="small"
            sx={{ textTransform: 'none', fontWeight: 500, fontSize: 12 }}
            startIcon={<AddIcon />}
            onClick={onAddKey}
          >
            {t('ADD KEY')}
          </Button>
        </Box>
      </Box>

      <Divider />

      <AgGridReact<KeyItem>
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        getRowId={getRowId}
        {...defaultGridOptions}
        context={{ highlightReadOnly: false }}
        pagination={false}
        defaultColDef={{
          ...defaultGridOptions.defaultColDef,
          resizable: true,
          sortable: true,
          filter: true,
        }}
        onSelectionChanged={onSelectionChanged}
        animateRows
        suppressCellFocus
      />

      <GridPagination
        currentPage={pagination.page}
        totalCount={totalCount}
        pageSize={pagination.pageSize}
        pageSizeOptions={[50, 100, 200, 500]}
        onPaginationChange={onPaginationChange}
      />

      <ExcelUploadDialog
        open={openUpload}
        onClose={() => setOpenUpload(false)}
        onUploadComplete={(rows) => {
          onExcelImport(rows);
          setOpenUpload(false);
        }}
      />

      <LanguageSettingDialog
        open={openLangSetting}
        onClose={() => setOpenLangSetting(false)}
      />
    </Box>
  );
}
