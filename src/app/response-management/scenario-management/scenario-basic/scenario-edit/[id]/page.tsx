// app/response-management/scenario-management/scenario-basic/scenario-edit/[id]/page.tsx
'use client';

import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import {
  Box,
  Typography,
  Divider,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import CategorySelectionModal from '@/components/modal/CategorySelectionModal';
import { COLORS } from '@/lib/theme';
import { ScenarioTable } from '@/lib/types/scenario';
import { useCategoryStore } from '@/lib/store/categoryStore';
import { formatDateTime } from '@/lib/utils/Utils';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// react-hook-form에서 사용할 폼 데이터 타입
interface IFormInput {
  scenarioName: string;
  category: {
    id: string;
    name: string;
  };
  created_at?: string;
  updated_at?: string | null;
}

export default function CategoryEdit() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const params = useParams();
  const idParam = (params as { id?: string })?.id;

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm<IFormInput>({
    defaultValues: {
      scenarioName: '',
      category: { id: '', name: '전체' }, // 기본값 설정
      created_at: '',
      updated_at: '',
    },
  });
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);
  const [isLoading, setLoading] = useState(true);
  const { refreshCategoryData } = useCategoryStore();

  // 최초 로딩 시
  useEffect(() => {
    if (idParam) {
      const loadAllData = async () => {
        setLoading(true);
        try {
          const [categories, scenarioData] = await Promise.all([
            refreshCategoryData('I'),
            apiClient.get(`/chat/scenarios/${idParam}`).then((res: any) => {
              return res;
            }),
          ]);

          if (scenarioData) {
            const categoryName = categories.find(
              (r) => r.id === scenarioData.category_id,
            )?.name;

            reset({
              scenarioName: scenarioData.name,
              category: {
                id: scenarioData.category_id,
                name: categoryName || '—', // 이름이 없으면 fallback 처리
              },
              created_at: formatDateTime(scenarioData.created_at),
              updated_at: formatDateTime(scenarioData.updated_at),
            });
          }
        } catch (error) {
          showSnackbar('error', `Failed to fetch scenario data: ${error}`);
        } finally {
          setLoading(false);
        }
      };

      loadAllData();
    }
  }, [idParam]);

  // 폼 제출 핸들러
  const onSubmit: SubmitHandler<IFormInput> = async (data: IFormInput) => {
    const payload: ScenarioTable = {
      name: data.scenarioName,
      category_id: data.category.id,
      nodes: [],
      edges: [],
    };

    await showConfirm('저장 확인', '저장 하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          setLoading(true);
          try {
            await apiClient.put(`/chat/scenarios/${idParam}`, payload);
            showAlert('success', '수정', `save complete.`).then(() => {
              router.push(
                `/response-management/scenario-management/scenario-basic/scenario-list`,
              );
            });
          } catch (error) {
            showSnackbar('error', `Error:' ${error}`);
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
          Edit Scenario
        </Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            variant="outlined"
            onClick={() => {
              router.push(
                `/response-management/scenario-management/scenario-basic/scenario-list`,
              );
            }}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={() => {
              handleSubmit(onSubmit)();
            }}
          >
            Save
          </Button>
          {/* ... 버튼 등 추가 */}
        </Stack>
      </Box>

      {/* Basic Info */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box
          p={3}
          border={1}
          borderColor="grey.300"
          borderRadius={2}
          bgcolor="white"
        >
          <Typography variant="h6" fontWeight={600} mb={1}>
            Basic Info
          </Typography>
          <Divider />

          {/* Grid를 Box와 Flexbox로 변경 */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 4,
              mt: 2,
            }}
          >
            {/* 좌측 열 */}
            <Box
              sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              {/* Scenario Name 필드 */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography
                  component="label"
                  htmlFor="scenarioName"
                  fontWeight={500}
                  width={180}
                >
                  Scenario Name *
                </Typography>
                <TextField
                  id="scenarioName"
                  fullWidth
                  size="small"
                  placeholder="Please enter the scenario name."
                  {...register('scenarioName', {
                    required: 'Scenario name is required.',
                  })}
                  error={!!errors.scenarioName}
                  helperText={errors.scenarioName?.message}
                />
              </Stack>

              {/* Category 필드 */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography
                  component="label"
                  htmlFor="category"
                  fontWeight={500}
                  width={180}
                >
                  Category
                </Typography>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      id="category"
                      fullWidth
                      size="small"
                      value={field.value.name}
                      onClick={() => setCategoryModalOpen(true)}
                      InputProps={{
                        readOnly: true,
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="search category"
                              onClick={() => setCategoryModalOpen(true)}
                            >
                              <SearchIcon />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Stack>
            </Box>

            {/* 우측 열 */}
            <Box
              sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}
            >
              {/* Created Date 필드 */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography component="label" fontWeight={500} width={180}>
                  Created Date
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="—"
                  {...register('created_at')}
                  InputProps={{
                    readOnly: true,
                  }}
                />
              </Stack>
              {/* Modified Date 필드 */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography component="label" fontWeight={500} width={180}>
                  Modified Date
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="—"
                  {...register('updated_at')}
                  InputProps={{
                    readOnly: true,
                  }}
                />
              </Stack>
            </Box>
          </Box>
        </Box>
      </form>

      {/* Scenario Editor */}
      <Box
        p={3}
        border={1}
        borderColor="grey.300"
        borderRadius={2}
        bgcolor="white"
        mt={1.25}
      >
        <Typography variant="h6" fontWeight={600} mb={1}>
          Scenario Editor
        </Typography>
        <Divider />
        <Box
          mt={2}
          sx={{
            width: '100%',
            height: '600px',
            border: `1px solid ${COLORS.blueGrey[100]}`,
            borderRadius: 1,
            overflow: 'hidden',
          }}
        >
          {/* ======================================= React Flow =========================================== */}
          <div>[] React Flow 영역</div>
          {/* ======================================= React Flow =========================================== */}
        </Box>
      </Box>

      {/* 카테고리 선택 모달 */}
      <CategorySelectionModal
        categoryType="S"
        open={isCategoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onSelect={(selected) => {
          // 모달에서 'Add'를 눌렀을 때 실행될 콜백
          // react-hook-form의 category 필드 값을 선택된 값으로 업데이트
          setValue(
            'category',
            { id: selected.id, name: selected.label },
            { shouldValidate: true },
          );
        }}
      />
    </Box>
  );
}
