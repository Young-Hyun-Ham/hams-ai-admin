'use client';

import { AnyARecord } from 'dns';

import React, {
  useMemo,
  useRef,
  useState,
  useCallback,
  useEffect,
} from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';

import type { ColDef } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { ApiDtoList } from '@/lib/types/apiDto';
import { GridPagination } from '@/components/GridPagination/GridPagination';
import { formatDateTime } from '@/lib/utils/Utils';

interface DtoListTableProps {
  rowData: ApiDtoList[];
  total: number;
  dtoNmSelected: string;
  handleDoubleClicked: (
    api_defn_id: string,
    dtoName: string,
    skip: number,
    limit: number,
  ) => void;
  handleSubmit: (dtoName: string, skip: number, limit: number) => void;
}

function DtoListTable({
  rowData,
  total,
  dtoNmSelected,
  handleDoubleClicked,
  handleSubmit,
}: DtoListTableProps) {
  const { t } = useTranslation();
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });
  const gridRef = useRef<AgGridReact<ApiDtoList>>(null);
  const columnDefs = useMemo<ColDef<ApiDtoList>[]>(
    () => [
      {
        headerName: t('Module'),
        field: 'module_name',
        width: 120,
        editable: false,
      },
      {
        headerName: t('Menu (T-Code)'),
        field: 'menuId',
        width: 200,
        editable: false,
      },
      {
        headerName: t('Endpoint'),
        field: 'endpoint',
        width: 400,
        editable: false,
      },
      {
        headerName: 'DTO NAME',
        headerClass: 'ag-center-header',
        children: [
          {
            headerName: t('REQ'),
            field: 'reqDtoName',
            width: 250,
            editable: false,
          },
          {
            headerName: t('RES'),
            field: 'resDtoName',
            width: 250,
            editable: false,
          },
          {
            headerName: t('Scenario'),
            field: 'scenarios',
            flex: 1,
            hide: true,
            editable: true,
            singleClickEdit: true,
            type: 'selectColumn',
            cellEditorParams: (params: any) => {
              console.log(params);
              return {
                valueFormatted: undefined,
                options: params.value.map((e: any) => ({
                  value: params.value,
                  label: e.prmtSetName,
                })),
              };
            },
            cellRendererParams: (params: any) => {
              return {
                valueFormatted: undefined,
                options: params.value.map((e: any) => ({
                  value: params.value,
                  label: e.prmtSetName,
                })),
              };
            },
          },
          {
            headerName: t('Scenario'),
            field: 'scenariosSelected',
            flex: 1,
            editable: true,
            singleClickEdit: true,
            type: 'selectColumn',
            cellEditorParams: (params: any) => {
              console.log(params);
              return {
                valueFormatted: undefined,
                options: params.data.scenarios.map((e: any) => ({
                  value: e.prmtSetId,
                  label: e.prmtSetName,
                })),
              };
            },
            cellRendererParams: (params: any) => {
              return {
                valueFormatted: undefined,
                options: params.data.scenarios.map((e: any) => ({
                  value: e.prmtSetId,
                  label: e.prmtSetName,
                })),
              };
            },
          },
          {
            headerName: t('Last Updated'),
            field: 'lcl_upd_dt',
            width: 180,
            editable: false,
            valueFormatter: (params: any) => formatDateTime(params.value),
          },
        ],
      },
    ],
    [t],
  );

  const handleCellDoubleClicked = (params: any) => {
    const rowData = params.data;
    const columnId = params.column.getId();
    if (columnId === 'endpoint') {
      console.log('Endpoint row double-clicked!', rowData);
      handleDoubleClicked(
        rowData.api_defn_id,
        dtoNmSelected,
        pagination.page,
        pagination.pageSize,
      );
    }
  };

  const handlePaginationChange = useCallback(
    (page: number, pageSize: number) => {
      setPagination({ page, pageSize });
      handleSubmit(dtoNmSelected, (page - 1) * pageSize, pageSize);
    },
    [dtoNmSelected, handleSubmit],
  );

  return (
    <Box
      className="ag-theme-quartz"
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Box
        sx={{
          flex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          p: 1,
          '& .ag-header': {
            borderTop: '1px solid #e0e0e0',
            backgroundColor: 'white',
          },
          '& .ag-root-wrapper': {
            border: 'none',
            borderRadius: 0,
          },
        }}
      >
        <AgGridReact<ApiDtoList>
          ref={gridRef}
          {...defaultGridOptions}
          rowData={rowData}
          context={{ highlightReadOnly: false }}
          popupParent={document.getElementById('my-modal-container')}
          stopEditingWhenCellsLoseFocus={true}
          columnDefs={columnDefs}
          pagination={false}
          onCellDoubleClicked={handleCellDoubleClicked}
          // onCellValueChanged={onCellValueChanged}
          noRowsOverlayComponentParams={{
            message: t('Please search the data'),
          }}
        />
        <GridPagination
          currentPage={pagination.page}
          totalCount={total}
          pageSize={pagination.pageSize || 50}
          pageSizeOptions={[50, 100, 200, 500]}
          onPaginationChange={handlePaginationChange}
        />
      </Box>
    </Box>
  );
}

export default React.memo(DtoListTable);
