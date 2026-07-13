// app/response-management/scenario-management/scenario-basic/scenario-create/page.tsx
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
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { COLORS } from '@/lib/theme';
import { ScenarioTable } from '@/lib/types/scenario';
import CategorySelectionModal from '@/components/modal/CategorySelectionModal';
import apiClient from '@/lib/api/apiClient';
import useAlert from '@/lib/hooks/useAlert';

// react-hook-form에서 사용할 폼 데이터 타입
interface IFormInput {
  scenarioName: string;
  category: {
    id: string;
    name: string;
  };
}

export default function ScenarioCreate() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<IFormInput>({
    defaultValues: {
      scenarioName: '',
      category: { id: '', name: '전체' }, // 기본값 설정
    },
  });
  const [isLoading, setLoading] = useState(false);
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);

  // 폼 제출 핸들러
  const onSubmit: SubmitHandler<IFormInput> = async (data: IFormInput) => {
    const payload: ScenarioTable = {
      name: data.scenarioName,
      category_id: data.category.id,
    };

    await showConfirm('저장 확인', '저장 하시겠습니까?').then(
      async (isConfirmed: boolean) => {
        if (isConfirmed) {
          setLoading(true);
          try {
            console.log('payload ==================> ', payload);
            await apiClient.post(`/chat/scenarios`, payload).then((res) => {
              showAlert('success', '성공', `save complete.`).then(() => {
                router.push(
                  `/response-management/scenario-management/scenario-basic/scenario-list`,
                );
              });
            });
          } catch (error) {
            showSnackbar('error', `Error: ${error}`);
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
          Add Scenario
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

          {/* 폼 필드 영역 */}
          <Stack spacing={2} mt={2}>
            {/* Scenario Name 필드 */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography
                component="label"
                htmlFor="scenarioName"
                fontWeight={500}
                width={250} // 레이블 너비 고정으로 정렬
              >
                Scenario Name *
              </Typography>
              <TextField
                id="scenarioName"
                fullWidth
                size="small"
                placeholder="Please enter the scenario name."
                // react-hook-form 등록
                {...register('scenarioName', {
                  required: 'Scenario name is required.',
                })}
                // 에러 처리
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
                width={250}
              >
                Category
              </Typography>
              {/* Controller를 사용하여 커스텀 입력 컴포넌트 제어 */}
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <TextField
                    id="category"
                    fullWidth
                    size="small"
                    value={field.value.name} // 표시되는 값은 카테고리 이름
                    onClick={() => setCategoryModalOpen(true)} // 클릭 시 모달 열기
                    InputProps={{
                      readOnly: true, // 직접 타이핑 방지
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
          </Stack>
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
          <div className="w-full" style={{ height: '100%' }}>
            []
          </div>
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
