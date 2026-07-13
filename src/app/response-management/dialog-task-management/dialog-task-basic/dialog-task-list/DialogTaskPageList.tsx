// app/response-management/dialog-task-management/dialog-task-basic/dialog-task-list/DialogTaskPageUI.tsx
'use client';

import { useRouter } from 'next/navigation';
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

import { COLORS } from '@/lib/theme';
import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import { useDialogTaskStore } from '@/lib/store/dialogTaskStore';
import { formatDateTime } from '@/lib/utils/Utils';
import { DialogTaskFilter, DialogTaskTable } from '@/lib/types/dialogTask';
import { useCategoryStore } from '@/lib/store/categoryStore';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

const TEMPLATE_SEARCH_OPTIONS = [{ label: 'Intent Name', value: 'intent' }];

// API 응답 데이터의 타입을 정의합니다.
interface ApiResponse {
  total: number;
  dialog_tasks: Omit<DialogTaskTable, 'no'>[]; // 'no'는 클라이언트에서 추가
}

function DialogTaskPageList() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  // 데이터를 관리할 state들을 선언합니다.
  const [rows, setRows] = useState<DialogTaskTable[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });

  // dialog-task store 데이터
  const { selectedCategoryId } = useCategoryStore();
  const { isLoading, setLoading } = useDialogTaskStore();

  const { register, handleSubmit, reset } = useForm<DialogTaskFilter>({
    defaultValues: {
      type: 'dialog-task',
      name: '',
    },
  });

  const columns: GridColDef<DialogTaskTable>[] = [
    // { field: "no", headerName: "No", width: 40, align: "center" },
    { field: 'id', headerName: 'Id', width: 100, align: 'center' },
    { field: 'name', headerName: 'Intent Name', minWidth: 300 },
    {
      field: 'linked_dialog-task',
      headerName: 'Linked Scenario',
      width: 200,
      disableColumnMenu: true,
    },
    {
      field: 'conversation_type',
      headerName: 'Conversation Type',
      align: 'center',
      width: 150,
      disableColumnMenu: true,
    },
    {
      field: 'updated_at',
      headerName: 'Last Modified Date',
      align: 'center',
      width: 150,
      disableColumnMenu: true,
    },
  ];

  useEffect(() => {
    onSearch();
  }, [selectedCategoryId]); // category 메뉴 변경 시

  // 시나리오 조회
  const onSearch = async (data?: DialogTaskFilter) => {
    const search_name = data ? (data.name ?? '') : '';
    setLoading(true);
    try {
      const getUrl = `/chat/dialog-task
        ?skip=0
        &limit=100
        ${selectedCategoryId ? '&category_id=' + selectedCategoryId : ''}
        ${search_name ? '&name=' + search_name : ''}
      `;
      const res: ApiResponse = await apiClient.get(getUrl.replace(/\s/g, ''));
      const formattedRows = res.dialog_tasks.map((dialogTask, index) => ({
        ...dialogTask,
        updated_at: formatDateTime(dialogTask.updated_at),
        no: index + 1,
      }));

      setRows(formattedRows);
      setTotal(res.total);
    } catch (error) {
      showSnackbar('error', `Failed to fetch Intent: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: DialogTaskFilter) => {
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

    await showConfirm('삭제 확인', '삭제 하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          setLoading(true);
          setRows((prevRows) =>
            prevRows.filter((row) => !selectedIds.has(row.id)),
          );
          try {
            await apiClient
              .post(`/chat/dialog-task/delete`, payload)
              .then((res) => {
                showAlert('success', '삭제', `delete complete.`);
              });
          } catch (error) {
            showSnackbar('error', `Failed to fetch entities: ${error}`);
          } finally {
            setLoading(false);
          }
        }
      },
    );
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
      height={'100%'}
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
          Intent List
        </Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            variant="contained"
            onClick={() => {
              // 등록 화면 이동
              router.push(
                `/response-management/dialog-task-management/dialog-task-basic/dialog-task-create`,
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
            defaultValue={'intent'}
            options={TEMPLATE_SEARCH_OPTIONS}
            {...register('type')}
          />
          <InputWithLabel
            label="Name"
            sx={{ minWidth: 320 }}
            size="small"
            placeholder="Please enter your search dialog-task name"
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
        checkboxSelection
        disableRowSelectionOnClick // checkbox 클릭 시에만 체크
        onRowSelectionModelChange={(newSelectionModel) => {
          setSelectionModel(newSelectionModel);
        }}
        rowSelectionModel={selectionModel}
        onRowDoubleClick={(params) => {
          router.push(
            `/response-management/dialog-task-management/dialog-task-basic/dialog-task-edit/${params.row.id}`,
          );
        }}
      />
    </Box>
  );
}

// memo 사용 : 불필요한 리렌더링을 방지하여 성능을 최적화
export default memo(DialogTaskPageList);
