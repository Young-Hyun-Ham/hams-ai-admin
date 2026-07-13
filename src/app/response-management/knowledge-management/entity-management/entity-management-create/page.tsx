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
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { COLORS } from '@/lib/theme';
import { EntityTable } from '@/lib/types/entity';
import { Entry } from '@/lib/types/entity';
import TagInput from '@/components/TagInput';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// react-hook-form에서 사용할 폼 데이터 타입
interface IFormInput {
  entityName: string;
  entries: Entry[];
}

export default function EntityCreate() {
  const router = useRouter();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<IFormInput>({
    defaultValues: {
      entityName: '',
      entries: [],
    },
  });
  const [isLoading, setLoading] = useState(false);

  const [entries, setEntries] = useState<Entry[]>([
    { id: crypto.randomUUID(), name: '', synonyms: [] },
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

  // 폼 제출 핸들러
  const onSubmit: SubmitHandler<IFormInput> = async (data: IFormInput) => {
    const payload: EntityTable = {
      sec_ofc_id: '000000',
      user_id: 'wisenut',
      name: data.entityName,
      entries: entries,
    };
    // console.log("save data ======================+> ", data);
    // console.log("save payload ======================+> ", payload);
    const isConfirmed = await showConfirm(
      '저장 확인',
      '저장 하시겠습니까?',
    ).then(async (isConfirmed) => {
      if (isConfirmed) {
        try {
          setLoading(true);
          await apiClient.post(`/chat/entity`, payload).then((res) => {
            showAlert('success', '성공', `save complete.`).then(() => {
              // 저장 후 목록 화면 이동
              router.push(
                `/response-management/knowledge-management/entity-management/entity-management-list`,
              );
            });
          });
        } catch (error) {
          showSnackbar('error', `Error: ${error}`);
        } finally {
          setLoading(false);
        }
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
          Add Entity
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
                        key={entry.id}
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
      </form>
    </Box>
  );
}
