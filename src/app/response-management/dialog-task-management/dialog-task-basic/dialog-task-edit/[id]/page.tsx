// app/response-management/dialog-task-management/dialog-task-basic/dialog-task-edit/[id]/page.tsx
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
import {
  ConditionalResponse,
  DefaultResponse,
  DialogTaskTable,
  DialogTaskTaskBody,
  UserQueryTable,
} from '@/lib/types/dialogTask';
import { useCategoryStore } from '@/lib/store/categoryStore';
import { formatDateTime } from '@/lib/utils/Utils';
import UserQuery from '@/components/UserQuery';
import KeywordAnswer from '@/components/KeywordAnswer';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

interface IFormInput {
  intentName: string;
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
      intentName: '',
      category: { id: '', name: '전체' }, // 기본값 설정
      created_at: '',
      updated_at: '',
    },
  });
  const [isCategoryModalOpen, setCategoryModalOpen] = useState(false);
  const [userQueries, setUserQueries] = useState<UserQueryTable[]>([]);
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
  const [conditionalFormsData, setConditionalFormsData] = useState<
    ConditionalResponse[]
  >([]);
  const [isLoading, setLoading] = useState(true);
  const { refreshCategoryData } = useCategoryStore();

  // 최초 로딩 시
  useEffect(() => {
    if (idParam) {
      const loadAllData = async () => {
        setLoading(true);
        try {
          const [categories, dialogTaskData] = await Promise.all([
            // 카테고리 데이터 가져오기 (스토어 함수 호출)
            refreshCategoryData('I'),
            await apiClient
              .get(`/chat/dialog-task/${idParam}`)
              .then((res: any) => {
                return res;
              }),
          ]);
          if (dialogTaskData) {
            // console.log("==========================> ", dialogTaskData);
            const categoryName = categories.find(
              (r) => r.id === dialogTaskData.category_id,
            )?.name;

            // form에 데이터 넣기
            reset({
              intentName: dialogTaskData.name,
              category: {
                id: dialogTaskData.category_id,
                name: categoryName || '—', // 이름이 없으면 fallback 처리
              },
              created_at: formatDateTime(dialogTaskData.created_at),
              updated_at: formatDateTime(dialogTaskData.updated_at),
            });
            // UserQuery
            const formmattedUserQueriesData: UserQueryTable[] =
              dialogTaskData.triggering_sentence_list.map(
                (data: UserQueryTable) => ({
                  ...data,
                  id: crypto.randomUUID(),
                }),
              );
            setUserQueries(formmattedUserQueriesData);
            // to-be data 정제 소스 backup
            // Default answer
            // const formmattedDefaultAnswerData: DefaultResponse[] = dialogTaskData.task_body.defaultResponse?.map((defaultItem: DefaultResponse) => {
            //   if (!defaultItem.messages || defaultItem.messages.length === 0) {
            //     return {
            //       ...defaultFormData,
            //       id: "default-01",
            //     };
            //   }
            //   const [firstMessage, ...restOfMessages] = defaultItem.messages;
            //   const messageParts = firstMessage.message?.split(";");

            //   return {
            //     ...defaultItem,
            //     id: "default-01",
            //     messages: [
            //       {
            //         ...firstMessage,
            //         scenarioId: messageParts?.[0],
            //         scenarioLabel: messageParts?.[1]
            //       },
            //       ...restOfMessages // 나머지 메시지들은 그대로 이어붙이기
            //     ]
            //   };
            // });
            // if (formmattedDefaultAnswerData.length === 0) {
            //   showAlert("error", "데이터 오류", "default answer 데이터가 존재하지 않습니다. 목록으로 이동합니다.").then(() => {
            //     router.push(`/response-management/dialog-task-management/dialog-task-basic/dialog-task-list`);
            //   });
            //   return;
            // }
            // setDefaultFormData(formmattedDefaultAnswerData[0]);
            // console.log("==========================> defaultResponse : ", dialogTaskData.task_body.defaultResponse);
            const formmattedDefaultAnswerData: DefaultResponse =
              dialogTaskData.task_body.defaultResponse;
            if (!formmattedDefaultAnswerData) {
              showAlert(
                'error',
                '데이터 오류',
                'default answer 데이터가 존재하지 않습니다. 목록으로 이동합니다.',
              ).then(() => {
                router.push(
                  `/response-management/dialog-task-management/dialog-task-basic/dialog-task-list`,
                );
              });
              return;
            }
            formmattedDefaultAnswerData.id = 'default-01';
            const messageParts = (
              formmattedDefaultAnswerData.message ?? ';'
            ).split(';');
            formmattedDefaultAnswerData.scenarioId = messageParts[0];
            formmattedDefaultAnswerData.scenarioLabel = messageParts[1];
            setDefaultFormData(formmattedDefaultAnswerData);
            // to-be data 정제 소스 backup
            // Conditional answer
            // console.log("Conditional answer data =======> ", dialogTaskData.task_body.conditionalResponseList)
            // const formmattedConditionalAnswerData: ConditionalResponse[] = dialogTaskData.task_body.conditionalResponse.map((item: ConditionalResponse) => {
            //   return {
            //     ...item,
            //     id: `conditional-${crypto.randomUUID()}`,
            //     messagesByChannelList: item.messagesByChannelList?.map((channelItem: DefaultResponse) => {
            //       if (!channelItem.messages || channelItem.messages.length === 0) {
            //         return channelItem;
            //       }
            //       const [firstMessage, ...restOfMessages] = channelItem.messages;
            //       const messageParts = firstMessage.message?.split(';');
            //       return {
            //         ...channelItem,
            //         messages: [
            //           {
            //             ...firstMessage,
            //             scenarioId: messageParts?.[0],
            //             scenarioLabel: messageParts?.[1],
            //           },
            //           ...restOfMessages,
            //         ],
            //       };
            //     }),
            //   };
            // });
            // setConditionalFormsData(formmattedConditionalAnswerData);
            // console.log("==========================> conditionalResponse : ", dialogTaskData.task_body.conditionalResponse);
            const formmattedConditionalAnswerData: ConditionalResponse[] =
              dialogTaskData.task_body.conditionalResponse.map(
                (item: ConditionalResponse) => {
                  const messageParts = (item.message ?? ';').split(';');
                  return {
                    ...item,
                    id: `conditional-${crypto.randomUUID()}`,
                    scenarioId: messageParts[0],
                    scenarioLabel: messageParts[1],
                  };
                },
              );
            setConditionalFormsData(formmattedConditionalAnswerData);
          }
        } catch (error) {
          showSnackbar('error', `Failed to fetch initial data: ${error}`);
        } finally {
          setLoading(false);
        }
      };

      loadAllData();
    }
  }, [idParam]);

  // 폼 제출 핸들러
  const onSubmit: SubmitHandler<IFormInput> = async (data: IFormInput) => {
    const answerData: DialogTaskTaskBody | undefined = {
      defaultResponse: defaultFormData ?? null,
      conditionalResponse: conditionalFormsData ?? null,
    };
    const queryData: UserQueryTable[] | undefined = userQueries ?? null;

    const payload: DialogTaskTable = {
      name: data.intentName,
      category_id: data.category.id,
      task_body: answerData,
      triggering_sentence_list: queryData,
    };
    // console.log("save data ===============> ", payload);
    await showConfirm('저장 확인', '저장 하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          try {
            await apiClient.put(`/chat/dialog-task/${idParam}`, payload);
            showAlert('success', '수정', `save complete.`).then(() => {
              router.push(
                `/response-management/dialog-task-management/dialog-task-basic/dialog-task-list`,
              );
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
          Edit DialogTask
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
              {/* DialogTask Name 필드 */}
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography
                  component="label"
                  htmlFor="IntentName"
                  fontWeight={500}
                  width={180}
                >
                  Intent Name *
                </Typography>
                <TextField
                  id="IntentName"
                  fullWidth
                  size="small"
                  placeholder="Please enter the DialogTask name."
                  {...register('intentName', {
                    required: 'DialogTask name is required.',
                  })}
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
      {conditionalFormsData?.map((form, index) => (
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
