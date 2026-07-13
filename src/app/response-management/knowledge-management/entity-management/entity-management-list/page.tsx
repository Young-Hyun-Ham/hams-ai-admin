// app/response-management/knowledge-management/entity-management/entity-list/page.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';

import { COLORS } from '@/lib/theme';
import { formatDateTime } from '@/lib/utils/Utils';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { EntityFilter, EntityTableList } from '@/lib/types/entity';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// [인수인계 메모]
// - 역할: entiry 목록 화면 렌더링.

const ENTITY_SEARCH_OPTIONS = [{ label: 'Entity Name', value: 'entity' }];

// API 응답 데이터의 타입을 정의합니다.
interface ApiResponse {
  total: number;
  entity: Omit<EntityTableList, 'no'>[]; // 'no'는 클라이언트에서 추가
}

export default function CategoryList() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  // 데이터를 관리할 state들을 선언합니다.
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [isLoading, setLoading] = useState<boolean>(true);
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });
  const { register, handleSubmit, reset } = useForm<EntityFilter>({
    defaultValues: {
      type: 'entity',
      name: '',
    },
  });

  const columns: GridColDef<EntityTableList>[] = [
    // { field: "no", headerName: "No", width: 40, align: "center" },
    // { field: "id", headerName: "Id", width: 100, align: "center" },
    { field: 'name', headerName: 'Entity Name', width: 300 },
    {
      field: 'entries',
      headerName: 'Entry Name',
      align: 'left',
      minWidth: 300,
    },
    {
      field: 'created_at',
      headerName: 'Created Date',
      align: 'center',
      width: 150,
      disableColumnMenu: true,
      sortable: false,
    },
  ];

  useEffect(() => {
    // 최초 실행
    onSearch();
  }, []);

  // 조회
  const onSearch = async (data?: EntityFilter) => {
    const search_name = data ? (data.name ?? '') : '';
    setLoading(true);
    try {
      const getUrl = `/chat/entity
        ?skip=0
        &limit=100
        ${search_name ? '&name=' + search_name : ''}
      `;
      const res: ApiResponse = await apiClient.get(getUrl.replace(/\s/g, ''));
      const formattedRows = res.entity.map((item, index) => ({
        ...item,
        created_at: formatDateTime(item.created_at),
        no: index + 1,
      }));

      setTotal(res.total);
      setRows(formattedRows);
    } catch (error) {
      showSnackbar('error', `Failed to fetch entities: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  // 검색
  const onSubmit = (data: EntityFilter) => {
    onSearch(data);
  };

  const selectedIds = useMemo(() => {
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

    await showConfirm('삭제 확인', '삭제하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          setLoading(true);
          setRows((prevRows) =>
            prevRows.filter((row) => !selectedIds.has(row.id)),
          );
          try {
            await apiClient.post(`/chat/entity/delete`, payload).then((res) => {
              showAlert('success', '삭제', `delete complete.`);
            });
          } catch (error) {
            showAlert('error', '오류', `Failed to fetch entities: ${error}`);
          } finally {
            setLoading(false);
            onSearch();
          }
        }
      },
    );
  };

  return (
    <Box
      flex={1}
      sx={{ minHeight: 0 }}
      height={'100%'}
      display={'flex'}
      flexDirection={'column'}
      gap={1.5}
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
        border={1}
        flexGrow={1}
        height={0}
        minHeight={0}
        borderRadius={2}
        borderColor={COLORS.blueGrey[100]}
        display={'flex'}
        overflow={'hidden'}
      >
        {/* grid 영역 */}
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
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Typography variant="h5" fontWeight={600}>
              Entity List
            </Typography>
            <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
              <Button
                variant="contained"
                onClick={() => {
                  // 등록 화면 이동
                  router.push(
                    `/response-management/knowledge-management/entity-management/entity-management-create`,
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
                defaultValue={'entity'}
                options={ENTITY_SEARCH_OPTIONS}
                {...register('type')}
              />
              <InputWithLabel
                label="Name"
                sx={{ minWidth: 320 }}
                size="small"
                placeholder="Please enter your search entity name"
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
            // 체크박스 활성화
            checkboxSelection
            // 행 선택이 변경될 때마다 selectionModel 상태 업데이트
            onRowSelectionModelChange={(newSelectionModel) => {
              setSelectionModel(newSelectionModel);
            }}
            disableRowSelectionOnClick // checkbox 클릭 시에만 체크
            // 현재 선택된 행들을 그리드에 알려줌 (Controlled Component)
            rowSelectionModel={selectionModel}
            onRowDoubleClick={(params) => {
              console.log(params.row);
              router.push(
                `/response-management/knowledge-management/entity-management/entity-management-edit/${params.row.id}`,
              );
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
