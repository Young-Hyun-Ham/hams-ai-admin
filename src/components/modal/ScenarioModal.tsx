// @/components/ScenarioModal.tsx
'use client';

import {
  Box,
  Button,
  Stack,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import { memo, useEffect, useState } from 'react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useForm } from 'react-hook-form';

import { COLORS } from '@/lib/theme';
import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import { ScenarioFilter, ScenarioTable } from '@/lib/types/scenario';
import { useScenarioStore } from '@/lib/store/scenarioStore';

const SCENARIO_SEARCH_OPTIONS = [{ label: 'Scenario Name', value: 'scenario' }];

interface ApiResponse {
  total: number;
  scenarios: Omit<any, 'no'>[];
}

// [수정] Prop 이름 변경 및 onSelect 타입 구체화 (부모 컴포넌트와 일치시키기 위함)
interface ScenarioModalProps {
  categoryId?: string;
  open: boolean;
  onClose: () => void;
  onSelect: (scenario: { id: string; name: string }) => void;
}

function ScenarioModal({
  open,
  onClose,
  onSelect,
  categoryId,
}: ScenarioModalProps) {
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  // [제거] 모달에서는 단일 클릭으로 선택하므로 체크박스 다중 선택 관련 상태는 제거합니다.
  const [selectedData, setSelectedData] = useState<any>();

  const { isLoading, setLoading } = useScenarioStore();
  const { register, handleSubmit, reset } = useForm<ScenarioFilter>({
    defaultValues: {
      type: 'scenario',
      name: '',
    },
  });

  const columns: GridColDef<ScenarioTable>[] = [
    { field: 'id', headerName: 'Id', width: 100, align: 'center' },
    { field: 'name', headerName: 'Scenario Name', flex: 1 },
    {
      field: 'updated_at',
      headerName: 'Last Modified Date',
      align: 'center',
      width: 200,
    },
  ];

  useEffect(() => {
    // 모달이 열릴 때 그리고 categoryId가 변경될 때 데이터를 조회합니다.
    if (open) {
      onSearch();
    }
  }, [open, categoryId]);

  const onSearch = async (data?: ScenarioFilter) => {
    const search_name = data ? (data.name ?? '') : '';
    setLoading(true);
    try {
      const getUrl = `http://localhost:8082/api/v1/chat/scenarios?
        skip=0&
        limit=100
        ${categoryId ? '&category_id=' + categoryId : ''}
        ${search_name ? '&name=' + search_name : ''}
      `;
      const response = await fetch(getUrl.replace(/\s/g, ''));
      if (!response.ok) throw new Error('Network response was not ok');

      const responseData: ApiResponse = await response.json();
      const formattedRows = responseData.scenarios.map((scenario, index) => ({
        ...scenario,
        no: index + 1,
      }));

      setRows(formattedRows);
      setTotal(responseData.total);
    } catch (error) {
      console.error('Failed to fetch scenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: ScenarioFilter) => {
    onSearch(data);
  };

  return (
    // [수정] UI 전체를 Dialog 컴포넌트로 감쌉니다.
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={600}>
            Select Scenario
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" onClick={onClose}>
              CLOSE
            </Button>
            <Button
              variant="contained"
              onClick={() => {
                // 현재 선택한 행 부모에 보내기
                onSelect({ id: selectedData.id, name: selectedData.name });
                onClose();
              }}
            >
              Selected SCENARIO
            </Button>
          </Stack>
        </Box>
      </DialogTitle>
      <DialogContent>
        {/* 검색 영역 */}
        <Box
          border={1}
          borderColor={COLORS.blueGrey[100]}
          borderRadius={2}
          p={1.5}
          mt={1}
        >
          <form
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            onSubmit={handleSubmit(onSubmit)}
          >
            <div>Total {total} Items</div>
            <Box flex={1} />
            <SelectWithLabel
              label="type"
              size="small"
              sx={{ minWidth: 160 }}
              defaultValue={'scenario'}
              options={SCENARIO_SEARCH_OPTIONS}
              {...register('type')}
            />
            <InputWithLabel
              label="Name"
              sx={{ minWidth: 320 }}
              size="small"
              placeholder="Please enter your search scenario name"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSubmit(onSubmit)();
                }
              }}
              {...register('name')}
            />
            {/* 검색 버튼을 form 안에 추가하여 명시적으로 제출할 수 있게 합니다. */}
            <Button type="submit" variant="outlined">
              Search
            </Button>
          </form>
        </Box>

        {/* 데이터 그리드 */}
        <DataGrid
          rows={rows}
          columns={columns}
          hideFooter
          sx={{ flexGrow: 1, mt: 1.5, height: 500 }} // 모달에 맞게 높이 고정
          loading={isLoading}
          onRowClick={(params) => {
            setSelectedData({ id: params.row.id, name: params.row.name });
          }}
          onRowDoubleClick={(params) => {
            onSelect({ id: params.row.id, name: params.row.name });
            onClose();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

export default memo(ScenarioModal);
