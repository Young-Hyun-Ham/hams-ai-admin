// app/response-management/dialog-task-management/dialog-task-basic/dialog-task-create/page.tsx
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
import { useEffect, useState } from 'react';

import { COLORS } from '@/lib/theme';
import {
  DialogTaskTable,
  ConditionalResponse,
  DefaultResponse,
  DialogTaskTaskBody,
  UserQueryTable,
} from '@/lib/types/dialogTask';
import CategorySelectionModal from '@/components/modal/CategorySelectionModal';
import KeywordAnswer from '@/components/KeywordAnswer';
import UserQuery from '@/components/UserQuery';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// react-hook-form에서 사용할 폼 데이터 타입
interface IFormInput {
  intentName: string;
  category: {
    id: string;
    name: string;
  };
}

export default function DialogTaskCreate() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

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
      intentName: '',
      category: { id: '', name: '전체' }, // 기본값 설정
    },
  });
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);

  // user query
  const [userQueries, setUserQueries] = useState<UserQueryTable[]>([]);

  // Default 답변에 대한 상태 (단일 객체)
  const [defaultFormData, setDefaultFormData] = useState<DefaultResponse>({
    id: 'default-01',
    type: 'TEXT',
    delaySec: 1,
    messages: [
      {
        image: '',
        message: '',
        buttonList: [],
        scenarioId: '',
        scenarioLabel: '',
      },
    ],
    channelCode: 'default',
    receiveType: 'Sequential',
    message: '',
    scenarioId: '',
    scenarioLabel: '',
  });

  // Conditional 답변 목록에 대한 상태 (객체 배열)
  const [conditionalFormsData, setConditionalFormsData] = useState<
    ConditionalResponse[]
  >([]);
  const [isLoading, setLoading] = useState(false);

  // 폼 제출 핸들러
  const onSubmit: SubmitHandler<IFormInput> = async (data: IFormInput) => {
    const queryData: UserQueryTable[] | undefined = userQueries ?? null;
    const answerData: DialogTaskTaskBody | undefined = {
      defaultResponse: defaultFormData ?? null,
      conditionalResponse: conditionalFormsData ?? null,
    };

    const payload: DialogTaskTable = {
      name: data.intentName,
      category_id: data.category.id,
      task_body: answerData,
      triggering_sentence_list: queryData,
    };
    // console.log("save data ===============> ", payload);
    await showConfirm('저장 확인', '저장 하시겠습니까?').then(
      async (isComfirmed) => {
        if (isComfirmed) {
          try {
            await apiClient.post(`/chat/dialog-task`, payload).then(() => {
              showAlert('success', '등록', `regist complete.`).then(() => {
                router.push(
                  `/response-management/dialog-task-management/dialog-task-basic/dialog-task-list`,
                );
              });
            });
          } catch (error) {
            showSnackbar('error', `Error:' ${error}`);
          }
        }
      },
    );
  };

  const handleAddAnswerForm = () => {
    const newForm: ConditionalResponse = {
      id: `conditional-${crypto.randomUUID()}`, // 중복되지 않는 고유 ID 생성
      nextDialogTaskId: '1',
      operator: 'AND',
      patterns: '',
      messagesByChannelList: [
        {
          type: 'TEXT',
          delaySec: 1,
          messages: [
            {
              image: '',
              message: '',
              buttonList: [],
              scenarioId: '',
              scenarioLabel: '',
            },
          ],
          channelCode: 'default',
          receiveType: 'Sequential',
        },
      ],
      keywords: '',
      message: '',
      scenarioId: '',
      scenarioLabel: '',
    };
    setConditionalFormsData((prevForms) => [...prevForms, newForm]);
  };

  // answer 변경 시
  const handleChange = (
    id: string,
    updatedData: DefaultResponse | ConditionalResponse,
  ) => {
    console.log('updatedData==========+> ', updatedData);
    // Default 답변이 변경된 경우
    if (id === defaultFormData.id) {
      setDefaultFormData(updatedData as DefaultResponse);
    }
    // Conditional 답변이 변경된 경우
    else {
      setConditionalFormsData((prevForms) =>
        prevForms.map((form) =>
          form.id === id ? (updatedData as ConditionalResponse) : form,
        ),
      );
    }
  };

  /** Conditional 답변 삭제 핸들러 */
  const handleDelete = (id: string) => {
    setConditionalFormsData((prevForms) =>
      prevForms.filter((form) => form.id !== id),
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
          Add Intent
        </Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            variant="outlined"
            onClick={() => {
              // 목록 화면 이동
              router.push(
                `/response-management/dialog-task-management/dialog-task-basic/dialog-task-list`,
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
            {/* DialogTask Name 필드 */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography
                component="label"
                htmlFor="dialog-taskName"
                fontWeight={500}
                width={250} // 레이블 너비 고정으로 정렬
              >
                Intent Name *
              </Typography>
              <TextField
                id="dialog-taskName"
                fullWidth
                size="small"
                placeholder="Please enter the dialog-task name."
                // react-hook-form 등록
                {...register('intentName', {
                  required: 'DialogTask name is required.',
                })}
                // 에러 처리
                error={!!errors.intentName}
                helperText={errors.intentName?.message}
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

      <Box
        p={3}
        border={1}
        borderColor="grey.300"
        borderRadius={2}
        bgcolor="white"
        mt={1.25}
      >
        {/* ======================================= User Query =========================================== */}
        <UserQuery queries={userQueries} onQueriesChange={setUserQueries} />
        {/* ======================================= User Query =========================================== */}
      </Box>

      {/* Default Answer 렌더링 */}
      <KeywordAnswer
        formNumber={1} // Default는 항상 첫번째이므로 번호가 필요없지만 props 구조상 전달
        formData={defaultFormData}
        onChange={handleChange}
        onDelete={() => {}} // Default 폼은 삭제 기능이 없으므로 빈 함수 전달
      />

      {/* Answer Form Components */}
      {conditionalFormsData.map((form, index) => (
        <KeywordAnswer
          key={form.id}
          formNumber={index + 1}
          formData={form}
          onChange={handleChange}
          onDelete={handleDelete}
        />
      ))}

      {/* 하단 버튼 */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight={600}></Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            type="button"
            variant="contained"
            onClick={handleAddAnswerForm}
          >
            + Add Keyword
          </Button>
        </Stack>
      </Box>

      {/* 카테고리 선택 모달 */}
      <CategorySelectionModal
        categoryType="I"
        open={isCategoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onSelect={(selected) => {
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
