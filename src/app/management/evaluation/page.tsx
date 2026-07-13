'use client';

/* React +───+ */
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Box } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { GridApi } from 'ag-grid-community';

/* Internal Components +───+*/
import FilterBar from './components/FilterBar';
import EvaluationList from './components/EvaluationList';
import EvaluationDetail from './components/EvaluationDetail';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';

/* Services & Utils  +───+*/
import { evaluationService } from '@/lib/api/services/evaluationService';

/* Types +───+ */
import { FilterState, Evaluation } from '@/lib/types/evaluation';
import FooterArea from '@/components/common/FooterArea';

/*  +───+ Component +───+ */
export default function FormatPage() {
  /* +───+ States +───+ */
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'list' | 'detail'>('list');

  const [masterRows, setMasterRows] = useState<Evaluation[]>([]);
  const [selectedRow, setSelectedRow] = useState<Evaluation | null>(null);
  const gridRef = useRef<AgGridReact<Evaluation>>(null);

  /* +───+ Pagination & Filter State +───+ */
  const [totalCount, setTotalCount] = useState(0);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 50,
  });

  const [filterState, setFilterState] = useState<FilterState>({
    dateRange: {
      start: new Date(new Date().getTime() - 3 * 24 * 60 * 60 * 1000),
      end: new Date(),
    },
    flow: '',
    min_overall_score: '0',
  });

  /* +───+ Functions +───+ */
  const handleSearch = useCallback(async () => {
    if (view !== 'list') setView('list');
    setLoading(true);
    try {
      const skip = (pagination.page - 1) * pagination.pageSize;
      const limit = pagination.pageSize;
      const evaluationResponse = await evaluationService.getEvaluationList(
        filterState.dateRange.start || null,
        filterState.dateRange.end || null,
        filterState.flow || null,
        Number(filterState.min_overall_score) || null,
        skip,
        limit,
      );
      const rows = evaluationResponse.items || [];

      setMasterRows(rows);
      setTotalCount(evaluationResponse.total);
    } catch (error) {
      console.error('Search failed', error);
      setMasterRows([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [filterState, pagination]);

  const handleRowSelected = async (
    selectedRowData: Evaluation | null,
    gridApi: GridApi,
  ) => {
    setLoading(true);
    try {
      const evaluationResponse = await evaluationService.getEvaluationDetail(
        selectedRowData?.eval_exec_id || '',
      );
      setSelectedRow(evaluationResponse);
      setView('detail');
    } catch (error) {
      console.error('Search failed', error);
    } finally {
      setLoading(false);
    }
  };

  /* +───+ Initial Load +───+ */
  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  /* +───+ Render +───+ */
  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      <FilterBar
        setData={setFilterState}
        onSearch={(data) => {}}
        onReset={() => {}}
      />

      <SectionArea
        sx={{
          height: 'auto',
          minHeight: '0',
          overFlow: 'hidden',
        }}
      >
        {view === 'list' && (
          <EvaluationList
            gridRef={gridRef}
            rowData={masterRows}
            onRowSelected={handleRowSelected}
            totalCount={totalCount}
            pagination={pagination}
            onPaginationChange={(page, pageSize) =>
              setPagination((prev) =>
                prev.page === page && prev.pageSize === pageSize
                  ? prev
                  : { page, pageSize },
              )
            }
          />
        )}
        {view === 'detail' && (
          <EvaluationDetail setView={setView} dataSelected={selectedRow} />
        )}
      </SectionArea>
      <FooterArea></FooterArea>
    </Box>
  );
}
