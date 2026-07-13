// app/response-management/project-management/project-basic/project-list/page.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  Stack,
  Typography,
  Checkbox,
  IconButton,
  Box,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import { DataGrid, GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import { useForm } from 'react-hook-form';
import React from 'react';

import { formatDateTime } from '@/lib/utils/Utils';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { ProjectFilter, ProjectTable } from '@/lib/types/project';
import { COLORS } from '@/lib/theme';
import ProjectFormModal from '@/components/modal/ProjectFormModal';
import useAlert from '@/lib/hooks/useAlert';
import { ModeType } from '@/lib/types/common';
import apiClient from '@/lib/api/apiClient';

// [인수인계 메모]
// - 역할: entiry 목록 화면 렌더링.

const ENTITY_SEARCH_OPTIONS = [{ label: 'Project Name', value: 'project' }];

// API 응답 데이터의 타입을 정의합니다.
interface ApiResponse {
  total: number;
  projects: Omit<ProjectTable, 'no'>[]; // 'no'는 클라이언트에서 추가
}

export default function ProjectList() {
  const { showAlert, showSnackbar, showConfirm } = useAlert();

  // 데이터를 관리할 state들을 선언합니다.
  const [rows, setRows] = useState<any[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [isLoading, setLoading] = useState<boolean>(true);
  const [mode, setMode] = useState<ModeType>('C');
  const [selectedId, setSelectedId] = useState<string>('');

  // project form modal
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });
  const { register, handleSubmit, reset } = useForm<ProjectFilter>({
    defaultValues: {
      type: 'project',
      name: '',
    },
  });

  const columns: GridColDef<ProjectTable>[] = [
    // { field: "no", headerName: "No", width: 40, align: "center" },
    {
      field: 'id',
      headerName: 'Id',
      width: 100,
      align: 'center',
      headerAlign: 'center',
    },
    { field: 'name', headerName: 'Project Name', flex: 1, minWidth: 300 },
    {
      field: 'created_at',
      headerName: 'Created Date',
      align: 'center',
      headerAlign: 'center',
      width: 150,
      disableColumnMenu: true,
      sortable: false,
    },
    {
      field: 'updated_at',
      headerName: 'Updated Date',
      align: 'center',
      headerAlign: 'center',
      width: 150,
      disableColumnMenu: true,
      sortable: false,
    },
    {
      field: 'actions',
      headerName: ' ',
      width: 100,
      sortable: false,
      align: 'center',
      headerAlign: 'center',
      disableColumnMenu: true,
      renderCell: (params) => (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // 행 전체가 클릭되는 것을 방지

              setMode('U');
              setModalOpen(true);
              if (params.row.id) setSelectedId(params.row.id);
            }}
            aria-label="edit"
          >
            <EditIcon />
          </IconButton>
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // 행 전체가 클릭되는 것을 방지
              handleDeleteQuery(params.row.id ?? '');
            }}
            aria-label="delete"
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  useEffect(() => {
    // 최초 실행
    onSearch();
  }, []);

  // 조회
  const onSearch = async (data?: ProjectFilter) => {
    const search_name = data ? (data.name ?? '') : '';
    setLoading(true);
    try {
      const getUrl = `/chat/project
        ?skip=0
        &limit=100
        ${search_name ? '&name=' + search_name : ''}
      `;
      const res: ApiResponse = await apiClient.get(getUrl.replace(/\s/g, ''));

      // 목록에 체크 박스 데이터 설정
      const starredIds = new Set(
        res.projects
          .filter((project) => project.bookmark_flag === true)
          .map((project) => project.id)
          .filter((id): id is string => id != null),
      );
      setSelectionModel({ type: 'include', ids: starredIds });

      const formattedRows = res.projects.map((project, index) => ({
        ...project,
        created_at: formatDateTime(project.created_at),
        updated_at: formatDateTime(project.updated_at),
        no: index + 1,
      }));
      setTotal(res.total);
      setRows(formattedRows);
    } catch (error) {
      showSnackbar('error', `Failed to fetch projects: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  // 검색
  const onSubmit = async (data: ProjectFilter) => {
    onSearch(data);
  };

  // 선택 삭제
  const handleDeleteQuery = async (id: string) => {
    if (!id) {
      showSnackbar('error', 'id does not exist.');
      return;
    }

    await showConfirm('삭제 확인', '삭제 하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          try {
            setLoading(true);
            await apiClient.delete(`/chat/project/${id}`).then((res) => {
              showAlert('success', '삭제', `delete complete.`);
            });
          } catch (error) {
            showSnackbar('error', `Error: ${error}`);
          } finally {
            setLoading(false);
            onSearch();
          }
        }
      },
    );
  };

  const handleOpenModal = () => {
    setMode('C');
    setSelectedId('');
    setModalOpen(true);
  };
  const handleCloseModal = () => setModalOpen(false);

  const handleSaveModal = async (formData: ProjectTable) => {
    const payload: ProjectTable = { ...formData };
    try {
      if (payload.modeType === 'C') {
        await apiClient.post(`/chat/project`, payload).then((res) => {
          showAlert('success', '등록', `regist complete.`);
        });
      } else if (payload.modeType === 'U') {
        await apiClient
          .put(`/chat/project/${payload.id}`, payload)
          .then((res) => {
            showAlert('success', '수정', `save complete.`);
          });
      }
    } catch (error) {
      showSnackbar('error', `Error: ${error}`);
    } finally {
      setLoading(false);
      onSearch(); // 저장 후 재 조회
    }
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
              Project List
            </Typography>
            <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
              <Button variant="contained" onClick={handleOpenModal}>
                ADD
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
                defaultValue={'project'}
                options={ENTITY_SEARCH_OPTIONS}
                {...register('type')}
              />
              <InputWithLabel
                label="Name"
                sx={{ minWidth: 320 }}
                size="small"
                placeholder="Please enter your search project name"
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
            slots={{
              baseCheckbox: (props) => {
                const { id, ...otherProps } = props;
                return (
                  <Checkbox
                    {...otherProps}
                    icon={<StarBorderIcon />}
                    checkedIcon={<StarIcon />}
                    slotProps={{
                      input: {
                        // 'htmlInput'을 'input'으로 변경
                        'aria-label': 'custom checkbox',
                      },
                    }}
                  />
                );
              },
            }}
            // 행 선택이 변경될 때마다 selectionModel 상태 업데이트
            onRowSelectionModelChange={(newSelectionModel) => {
              setSelectionModel(newSelectionModel);
            }}
            // 현재 선택된 행들을 그리드에 알려줌 (Controlled Component)
            rowSelectionModel={selectionModel}
            disableRowSelectionOnClick // checkbox 클릭 시에만 체크
            onRowClick={(params) => {
              // console.log(params.row);
              // router.push(`/response-management/project/edit/${params.row.id}`);
            }}
          />
        </Box>

        <ProjectFormModal
          open={isModalOpen}
          selectedId={selectedId}
          onClose={handleCloseModal}
          onSubmit={handleSaveModal}
        />
      </Box>
    </Box>
  );
}
