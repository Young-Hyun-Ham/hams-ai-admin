'use client';

import { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';

import APIInterfaceSearch from './components/APIInterfaceSearch';
import APIInterfaceInfo from './components/APIInterfaceInfo';

import { SearchReq } from '@/lib/types/apis';
import { apisService as feService } from '@/lib/api/services/apisService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';

const cleanParam = (val: string | undefined | null) => {
  if (val === 'all' || val === '' || val === null || val === undefined) {
    return undefined;
  }
  return val;
};

// Main Component
export default function Page() {
  const { t } = useTranslation(); // i18n
  // --- State Declarations ---
  const [loading, setLoading] = useState<boolean>(false);
  const [searchReq, setSearchReq] = useState<SearchReq | null>(null);

  // Data States
  const [dataListRow, setDataListRow] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [pagination, setPagination] = useState({
    page: page,
    pageSize: pageSize,
  });

  // --- Search and Data Loading Logic ---
  const handleSearchAction = useCallback(
    async (
      currentPage: number = page,
      currentPageSize: number = pageSize,
      searchParam: SearchReq | null = searchReq,
    ) => {
      try {
        setLoading(true);

        const skip = (currentPage - 1) * currentPageSize;
        const limit = currentPageSize;

        const res = await feService.getApiInterfaceInfo(
          cleanParam(searchParam?.http_sts) as string,
          cleanParam(searchParam?.api_item) as string,
          searchParam?.dt_from as string,
          searchParam?.dt_to as string,
          skip,
          limit,
        );
        setTotalCount(res.total || 0);

        setDataListRow(
          res.datas.map((row, index) => ({
            id: row.api_id ?? index,
            ...row,
          })),
        );
      } catch (error) {
        console.error('Error fetching Data List: ', error);
        setDataListRow([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize, searchReq],
  );

  // --- Detail Panel Handlers ---
  const resetPageState = () => {
    setDataListRow([]);
    setTotalCount(0);
    setPage(1);
    setPageSize(20);
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      <APIInterfaceSearch
        setData={() => {}}
        setLoading={setLoading}
        onSearch={async (formValue) => {
          const searchReq: SearchReq = {
            http_sts:
              formValue.httpStatus && formValue.httpStatus !== 'all'
                ? formValue.httpStatus
                : undefined,

            api_item:
              formValue.apiItem && formValue.apiItem !== 'all'
                ? formValue.apiItem
                : undefined,

            dt_from: formValue.dateRange.start
              ? formValue.dateRange.start.toISOString()
              : undefined,

            dt_to: formValue.dateRange.end
              ? formValue.dateRange.end.toISOString()
              : undefined,
          };

          setPage(1);
          setSearchReq(searchReq);
          await handleSearchAction(1, pageSize, searchReq);
        }}
        onResetPage={resetPageState}
      />

      <SectionArea
        sx={{
          gap: 1.5,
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
        <APIInterfaceInfo
          rowData={dataListRow}
          totalCount={totalCount}
          pagination={pagination}
          onPaginationChange={(page, pageSize) => {
            setPagination((prev) => {
              if (prev.page === page && prev.pageSize === pageSize) return prev;
              return { page, pageSize };
            });
            handleSearchAction(page, pageSize, searchReq);
          }}
        />
      </SectionArea>
    </Box>
  );
}
