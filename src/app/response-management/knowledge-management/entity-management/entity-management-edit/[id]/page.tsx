// app/response-management/knowledge-management/entity-management/entity-management-create/page.tsx
'use client';

import { useForm, SubmitHandler } from 'react-hook-form';
import {
  Box,
  Typography,
  Divider,
  Stack,
  TextField,
  IconButton,
  Button,
  CircularProgress,
  Chip,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { COLORS } from '@/lib/theme';
import { AssignedIntent, EntityTable } from '@/lib/types/entity';
import { Entry } from '@/lib/types/entity';
import TagInput from '@/components/TagInput';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// react-hook-form에서 사용할 폼 데이터 타입
interface IFormInput {
  entityName: string;
  entries: Entry[];
  assigned_intents: AssignedIntent[];
}

export default function EntityEdit() {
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
      entityName: '',
      entries: [],
      assigned_intents: [],
    },
  });
  const [isLoading, setLoading] = useState(true);

  const [entries, setEntries] = useState<Entry[]>([
    { id: crypto.randomUUID(), name: '', synonyms: [] },
  ]);

  const [assignedIntents, setAssignedIntents] = useState<AssignedIntent[]>([
    { id: '', name: '', patterns: '' },
  ]);

  // 새로운 엔트리 추가
  const addEntry = () => {
    const newEntry: Entry = {
      id: crypto.randomUUID(), // 고유 ID 생성
      name: '',
      synonyms: [],
    };
    setEntries([...entries, newEntry]);
  };

  // 엔트리 제거
  const removeEntry = (id: string) => {
    setEntries(entries.filter((entry) => entry.id !== id));
  };

  // Entry Name 변경 핸들러
  const handleEntryNameChange = (id: string, newName: string) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, name: newName } : entry,
      ),
    );
  };

  // Synonyms (태그) 변경 핸들러
  const handleSynonymsChange = (
    id: string,
    newSynonyms: string[],
    dupleChk: boolean,
  ) => {
    if (dupleChk) {
      showSnackbar('warning', `Synonyms cannot be added repeatedly.`);
      return;
    }

    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, synonyms: newSynonyms } : entry,
      ),
    );
  };

  useEffect(() => {
    if (idParam) {
      const loadAllData = async () => {
        setLoading(true);
        try {
          const [entityData] = await Promise.all([
            await apiClient.get(`/chat/entity/${idParam}`).then((res: any) => {
              return res;
            }),
          ]);

          if (entityData as EntityTable) {
            // form에 데이터 넣기
            reset({
              entityName: entityData.name,
              entries: entityData.entries,
            });
            // synonyms 데이터 id는 가져 오지 않으므로 랜덤값 줌.
            const formattedRows: Entry[] = entityData.entries.map(
              (item: Entry) => ({
                ...item,
                id: crypto.randomUUID(),
              }),
            );
            // entries data
            setEntries(formattedRows);
            // assigned intents data
            setAssignedIntents(entityData.assigned_intents);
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
    const payload: EntityTable = {
      name: data.entityName,
      entries: entries,
    };
    // console.log("save data ======================+> ", data);
    // console.log("save payload ======================+> ", payload);
    await showConfirm('저장 확인', '저장 하시겠습니까?').then(
      async (isConfirmed) => {
        if (isConfirmed) {
          try {
            await apiClient
              .put(`/chat/entity/${idParam}`, payload)
              .then((res) => {
                showAlert('success', '수정', `save complete.`).then(() => {
                  // 저장 후 목록 화면 이동
                  router.push(
                    `/response-management/knowledge-management/entity-management/entity-management-list`,
                  );
                });
              });
          } catch (error) {
            showSnackbar('error', `Error: ${error}`);
            console.error('Error:', error);
          }
        }
      },
    );
  };

  const go = async (id?: string) => {
    if (id) {
      await showConfirm(
        '이동 확인',
        'intent 상세 화면으로 이동 하시겠습니까?',
      ).then((isConfirmed) => {
        if (isConfirmed)
          router.push(
            `/response-management/dialog-task-management/dialog-task-basic/dialog-task-edit/${id}`,
          );
      });
    }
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
          Edit Entity
        </Typography>
        <Stack direction="row" spacing={1} justifyContent="flex-end" mt={2}>
          <Button
            variant="outlined"
            onClick={() => {
              // 목록 화면 이동
              router.push(
                `/response-management/knowledge-management/entity-management/entity-management-list`,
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
            {/* Entity Name 필드 */}
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography
                component="label"
                htmlFor="entityName"
                fontWeight={500}
                width={250} // 레이블 너비 고정으로 정렬
              >
                Entity Name *
              </Typography>
              <TextField
                id="entityName"
                fullWidth
                size="small"
                placeholder="Please enter the entity name."
                // react-hook-form 등록
                {...register('entityName', {
                  required: 'Entity name is required.',
                })}
                // 에러 처리
                error={!!errors.entityName}
                helperText={errors.entityName?.message}
              />
            </Stack>

            {/* Entries Area */}
            <Stack direction="row" spacing={2}>
              <Box sx={{ flex: 1 }}>
                <Box p={2} border={1} borderColor="grey.300" borderRadius={1}>
                  <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
                    <Typography
                      variant="body2"
                      sx={{ width: '20%', fontWeight: '500' }}
                    >
                      Entry Name
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ flex: 1, fontWeight: '500' }}
                    >
                      Synonym
                    </Typography>
                  </Stack>
                  <Stack spacing={1.5}>
                    {entries.map((entry, index) => (
                      <Stack
                        direction="row"
                        key={entry.id + '-' + index}
                        spacing={2}
                        alignItems="center"
                      >
                        <Stack spacing={0.5} sx={{ width: '20%' }}>
                          <TextField
                            size="small"
                            value={entry.name}
                            placeholder={'Please enter the entry name.'}
                            onChange={(e) =>
                              handleEntryNameChange(entry.id, e.target.value)
                            }
                          />
                        </Stack>
                        <Box sx={{ flex: 1 }}>
                          <TagInput
                            tags={entry.synonyms}
                            onTagsChange={(newTags, newTag) =>
                              handleSynonymsChange(entry.id, newTags, newTag)
                            }
                            placeholder={'Enter a synonym and press "Enter"'}
                          />
                        </Box>
                        {index > 0 ? (
                          <Stack spacing={0.5} sx={{ width: '30px' }}>
                            <IconButton
                              size="small"
                              onClick={() => removeEntry(entry.id)}
                              sx={{ width: 'fit-content' }}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Stack>
                        ) : (
                          <Stack spacing={0.5} sx={{ width: '30px' }}>
                            {' '}
                          </Stack>
                        )}
                      </Stack>
                    ))}
                  </Stack>
                </Box>
                <Button
                  onClick={addEntry}
                  variant="text"
                  sx={{ whiteSpace: 'nowrap' }}
                >
                  + Add Entry
                </Button>
              </Box>
            </Stack>
          </Stack>
        </Box>

        <Box
          p={3}
          border={1}
          borderColor="grey.300"
          borderRadius={2}
          bgcolor="white"
          mt={1.25}
        >
          <Typography variant="h6" fontWeight={600} mb={1}>
            Assigned Intents
          </Typography>
          <Divider />

          <Stack mt={1}>
            {assignedIntents.map((assignedIntent, index) => (
              <Box
                key={assignedIntent.id + '-' + index}
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 0.5,
                  p: '6px 10px',
                  border: '0px solid',
                  // borderColor: 'grey.400',
                  '&:hover': {
                    borderColor: 'common.black',
                  },
                  '&.Mui-focused': {
                    borderColor: 'primary.main',
                    boxShadow: '0 0 0 1px #1976d2',
                  },
                }}
              >
                <Box
                  onClick={() => {
                    go(assignedIntent.id);
                  }}
                >
                  <Chip
                    label={assignedIntent.name}
                    size="small"
                    sx={{
                      minWidth: '120px',
                      minHeight: '38px',
                      backgroundColor: '#f1efff', // 연한 보라색 배경
                      color: '#7367f0', // 텍스트 색상
                      fontWeight: '600', // 텍스트 굵기
                      borderRadius: '8px', // 모서리 둥글기 정도
                      cursor: 'pointer',
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      </form>
    </Box>
  );
}
