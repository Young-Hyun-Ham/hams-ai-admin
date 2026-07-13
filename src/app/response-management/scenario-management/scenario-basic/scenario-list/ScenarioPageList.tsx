// app/response-management/scenario-management/scenario-basic/scenario-list/ScenarioPageList.tsx
'use client';

import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { memo, useEffect, useMemo, useState } from 'react';
import { DataGrid, GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';

import { COLORS } from '@/lib/theme';
import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import { ScenarioFilter, ScenarioTable } from '@/lib/types/scenario';
import { useCategoryStore } from '@/lib/store/categoryStore';
import { useScenarioStore } from '@/lib/store/scenarioStore';
import { formatDateTime } from '@/lib/utils/Utils';
import apiClient from '@/lib/api/apiClient';
import useAlert from '@/lib/hooks/useAlert';

const SCENARIO_SEARCH_OPTIONS = [{ label: 'Scenario Name', value: 'scenario' }];

// API 응답 데이터의 타입을 정의합니다.
interface ApiResponse {
  total: number;
  scenarios: Omit<any, 'no'>[]; // 'no'는 클라이언트에서 추가
}

function ScenarioPageList() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  // 데이터를 관리할 state들을 선언합니다.
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });

  // category store 데이터
  const { selectedCategoryId } = useCategoryStore();
  const { isLoading, setLoading } = useScenarioStore();

  const { register, handleSubmit, reset } = useForm<ScenarioFilter>({
    defaultValues: {
      type: 'scenario',
      name: '',
    },
  });

  const columns: GridColDef<ScenarioTable>[] = [
    // { field: "no", headerName: "No", width: 40, align: "center" },
    { field: 'id', headerName: 'Id', width: 100, align: 'center' },
    { field: 'name', headerName: 'Scenario Name', minWidth: 300 },
    {
      field: 'updated_at',
      headerName: 'Last Modified Date',
      align: 'center',
      width: 200,
      disableColumnMenu: true,
    },
  ];

  useEffect(() => {
    onSearch();
  }, [selectedCategoryId]); // category 메뉴 변경 시

  // 시나리오 조회
  const onSearch = async (data?: ScenarioFilter) => {
    const search_name = data ? (data.name ?? '') : '';
    setLoading(true);
    try {
      const getUrl = `/chat/scenarios
        ?skip=0
        &limit=100
        ${selectedCategoryId ? '&category_id=' + selectedCategoryId : ''}
        ${search_name ? '&name=' + search_name : ''}
      `;
      const res: ApiResponse = await apiClient.get(getUrl.replace(/\s/g, ''));
      const formattedRows = res.scenarios.map((scenario, index) => ({
        ...scenario,
        updated_at: formatDateTime(scenario.updated_at),
        no: index + 1,
      }));

      setRows(formattedRows);
      setTotal(res.total);
    } catch (error) {
      console.error('Failed to fetch scenario:', error);
      // 에러 처리 (예: 에러 메시지 표시)
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: ScenarioFilter) => {
    onSearch(data);
  };

  const selectedIds: Set<any> = useMemo(() => {
    // '전체 선택' 상태일 때 (type: 'exclude', ids: 비어있음)
    // 현재 화면에 보이는 모든 행의 id를 반환
    if (selectionModel.type === 'exclude' && selectionModel.ids.size === 0) {
      return new Set(rows.map((row) => row.id));
    }
    // '부분 선택' 상태일 때
    // selectionModel.ids Set을 그대로 사용
    if (selectionModel.type === 'include') {
      return selectionModel.ids;
    }
    // '전체 선택' 후 일부 항목을 '선택 해제'했을 때
    if (selectionModel.type === 'exclude' && selectionModel.ids.size > 0) {
      const allIds = new Set(rows.map((row) => row.id));
      selectionModel.ids.forEach((id: any) => {
        allIds.delete(id);
      });
      return allIds;
    }
    // 기본값 (선택된 것 없음)
    return new Set();
  }, [selectionModel, rows]);

  const onDeleteSubmit = async () => {
    const payload: string[] = [...selectedIds];
    if (payload.length <= 0) {
      showAlert('warning', '알림', 'no rows selected.');
      return;
    }
    await showConfirm('삭제 확인', '삭제 하시겠습니까?').then(async () => {
      setLoading(true);
      setRows((prevRows) => prevRows.filter((row) => !selectedIds.has(row.id)));
      try {
        await apiClient.post(`/chat/scenarios/delete`, payload).then((res) => {
          showAlert('success', '삭제', `delete complete.`);
        });
      } catch (error) {
        console.error('Failed to fetch entities:', error);
        // 에러 처리 (예: 에러 메시지 표시)
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <Box
      flexGrow={1}
      flexBasis={'auto'}
      p={2}
      borderRight={0}
      borderColor={COLORS.blueGrey[100]}
      sx={{
        overflow: 'auto',
        minHeight: 0,
        minWidth: '184px',
      }}
    >
      {/* 로딩 오버레이 */}
      {isLoading && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(255, 255, 255, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 10, // 다른 요소들 위에 보이도록 z-index 설정
          }}
        >
          <CircularProgress />
        </Box>
      )}

      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight={600}>
          Scenario List
        </Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            variant="contained"
            onClick={() => {
              router.push(
                `/response-management/scenario-management/scenario-basic/scenario-create`,
              );
            }}
          >
            ADD
          </Button>
          <Button type="button" variant="outlined" onClick={onDeleteSubmit}>
            DELETE
          </Button>
          {/* ... 버튼 등 추가 */}
        </Stack>
      </Box>

      {/* 검색 영역 */}
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        p={1.5}
      >
        <form
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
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
        </form>
      </Box>

      <DataGrid
        rows={rows}
        columns={columns}
        hideFooter
        sx={{
          flexGrow: 1,
          mt: 1.5,
          height: 'auto',
          '& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root': {
            visibility: 'hidden', // 공간은 남겨두고 보이지 않게만 처리
          },
        }}
        loading={isLoading}
        checkboxSelection // 체크박스 활성화
        disableRowSelectionOnClick // checkbox 클릭 시에만 체크
        // 행 선택이 변경될 때마다 selectionModel 상태 업데이트
        onRowSelectionModelChange={(newSelectionModel) => {
          setSelectionModel(newSelectionModel);
        }}
        // 현재 선택된 행들을 그리드에 알려줌 (Controlled Component)
        rowSelectionModel={selectionModel}
        onRowDoubleClick={(params) => {
          console.log(params.row);
          router.push(
            `/response-management/scenario-management/scenario-basic/scenario-edit/${params.row.id}`,
          );
        }}
      />
    </Box>
  );
}

export default memo(ScenarioPageList);
