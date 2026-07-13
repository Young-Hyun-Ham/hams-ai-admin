'use client';

import React, { useState, useCallback } from 'react';
import { Box } from '@mui/material';

import FilterBar from './FilterBar';
import NxApiGrid from './NxApiGrid';

import { nxApiService } from '@/lib/api/services/nxApiService';
import { FilterState } from '@/lib/types/intent';
import { NxApis } from '@/lib/types/nxApis';

interface EndPointTableProps {
  onRowsChange: (rows: NxApis) => void;
  setLoading: (loading: boolean) => void;
  rowData: NxApis[];
  setRowData: (data: NxApis[]) => void;
  onResetAll: () => void;
}

function EndPointTable({
  onRowsChange,
  setLoading,
  rowData,
  setRowData,
  onResetAll,
}: EndPointTableProps) {
  const handleSearch = useCallback(
    async (searchParams: FilterState) => {
      setLoading(true);
      try {
        const res = await nxApiService.getNxApisManagement(searchParams);
        setRowData(res || []);
      } catch (error) {
        console.error('Search failed', error);
        setRowData([]);
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setRowData],
  );

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
      }}
    >
      <Box sx={{ p: 1, pb: 0 }}>
        <FilterBar
          setLoading={setLoading}
          onSearch={handleSearch}
          onResetData={onResetAll}
        />
      </Box>

      <NxApiGrid rowData={rowData} onRowsChange={onRowsChange} />
    </Box>
  );
}

export default React.memo(EndPointTable);
