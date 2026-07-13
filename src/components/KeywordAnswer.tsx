// @/components/KeywordAnswer.tsx
'use client';

import {
  Box,
  Typography,
  Divider,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tooltip,
  Collapse,
  SelectChangeEvent,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { memo, useEffect, useState } from 'react';

import {
  ConditionalResponse,
  DefaultResponse,
  Operator,
} from '@/lib/types/dialogTask';
import ScenarioModal from '@/components/modal/ScenarioModal';

interface KeywordAnswerProps {
  formNumber: number;
  formData: DefaultResponse | ConditionalResponse;
  onDelete: (id: string) => void;
  onChange: (
    id: string,
    updatedData: DefaultResponse | ConditionalResponse,
  ) => void;
}

type KeywordOp = { pattern: string; operator: Operator };

/** "키워드;OP,..." → [{ keyword, operator }] */
function parseKeywordOps(input: string | undefined): KeywordOp[] {
  if (!input) return [];

  return input
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [rawKeyword = '', rawOp = 'NONE'] = part.split(';');
      const pattern = rawKeyword.trim();
      const opUpper = rawOp.trim().toUpperCase();
      const operator: Operator =
        opUpper === 'AND' || opUpper === 'OR' || opUpper === 'NONE'
          ? (opUpper as Operator)
          : 'NONE';
      return { pattern, operator };
    })
    .filter((item) => item.pattern.length > 0);
}

/** [{ keyword, operator }] → "키워드;OP,..." */
function stringifyKeywordOps(list: KeywordOp[]): string {
  if (!list || list.length === 0) return '';

  // 마지막 항목의 operator는 항상 NONE으로 간주하여 문자열에서 제외합니다.
  return list
    .map((x, index) => {
      if (!x.pattern?.trim()) return '';
      // 마지막 요소가 아니면 operator를 포함, 마지막 요소는 pattern만 포함
      if (index < list.length - 1) {
        return `${x.pattern.trim()};${(x.operator ?? 'AND').toUpperCase()}`;
      } else {
        return x.pattern.trim();
      }
    })
    .filter(Boolean)
    .join(',');
}

function KeywordAnswer({
  formNumber,
  formData,
  onDelete,
  onChange,
}: KeywordAnswerProps) {
  const [isOpen, setOpen] = useState(true);
  const { id } = formData;
  const isDefault = id?.includes('default') ? true : false;

  const [isOptions, setOptions] = useState(false);
  const [isScenarioModalOpen, setScenarioModalOpen] = useState(false);
  const [registKeywords, setRegistKeywords] = useState<KeywordOp[]>([]);

  useEffect(() => {
    // console.log("onload =====> ", formData);
    // let initialKeywords: KeywordOp[] = [];
    if ('keywords' in formData) {
      // default 섹션은 keywords object가 없음.
      if ((formData as ConditionalResponse).keywords) {
        setRegistKeywords(
          parseKeywordOps((formData as ConditionalResponse).keywords),
        );
      } else {
        setRegistKeywords([{ pattern: '', operator: 'NONE' }]);
      }
    }
  }, []);

  // 부모 컴포넌트의 상태를 업데이트하는 함수
  const updateParentState = (keywords: KeywordOp[]) => {
    // 마지막 빈 값을 제외하고 실제 값만 부모에게 전달
    const keywordsToSave = keywords.filter((k) => k.pattern.trim() !== '');

    const keywordsString = stringifyKeywordOps(keywordsToSave);
    const updatedData = JSON.parse(
      JSON.stringify(formData),
    ) as ConditionalResponse;
    updatedData.keywords = keywordsString;

    if (id) onChange(id, updatedData);
  };

  // 재작성된 security office 변경 핸들러 - 수정 처리 필요
  const handleSecurityOfficeChange = (
    event:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent<string>,
    index: number,
  ) => {
    const { name, value } = event.target;
  };

  // 재작성된 키워드 변경 핸들러
  const handleKeywordsChange = (
    event:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent<string>,
    index: number,
  ) => {
    const { name, value } = event.target;

    // 1. 현재 변경 사항을 반영한 새로운 배열 생성 (불변성 유지)
    let newKeywords = registKeywords.map((item, i) =>
      i === index ? { ...item, [name]: value } : item,
    );

    // 2. "버튼명" 같은 중간 값을 지웠을 때 (빈 값으로 만들었을 때)
    if (name === 'pattern' && value === '') {
      // 마지막 입력창이 아니고, 전체가 2개 이상일 때만 삭제
      if (index < registKeywords.length - 1 && registKeywords.length > 1) {
        newKeywords = newKeywords.filter((_, i) => i !== index);
      }
    }

    // 3. 마지막 키워드 값이 변경되었을 때
    const isLastItem = index === registKeywords.length - 1;
    if (isLastItem && name === 'pattern' && value !== '') {
      // 현재 마지막 항목의 operator를 'AND'로 설정하고
      newKeywords[index].operator = 'AND';
      // 맨 뒤에 새로운 빈 입력창 추가
      newKeywords.push({ pattern: '', operator: 'NONE' });
    }

    // 4. 상태 업데이트 및 부모 컴포넌트에 변경 사항 전달
    setRegistKeywords(newKeywords);
    updateParentState(newKeywords);
  };

  // 입력 값 변경 핸들러
  const handleChange = (
    event:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent<string>,
  ) => {
    const { name, value } = event.target;
    // console.log("handleChange ======> ", formData);
    // 깊은 복사를 통해 불변성 유지
    const updatedData: DefaultResponse | ConditionalResponse = JSON.parse(
      JSON.stringify(formData),
    );
    if ('messages' in updatedData) {
      (updatedData as any).messages[0][name] = value;
      // 메세지 데이터 변경
      (updatedData as any).messages[0]['message'] =
        `${(updatedData as any).messages[0]['scenarioId']};${(updatedData as any).messages[0]['scenarioLabel']}`;
    } else {
      // Conditional 답변 타입 처리
      if (['patterns', 'operator'].includes(name)) {
        (updatedData as any)[name] = value;
      } else {
        if ('messagesByChannelList' in updatedData) {
          (updatedData.messagesByChannelList?.[0] as any).messages[0][name] =
            value;
          // 메세지 데이터 변경
          (updatedData.messagesByChannelList?.[0] as any).messages[0][
            'message'
          ] =
            `${(updatedData.messagesByChannelList?.[0] as any).messages[0]['scenarioId']};${(updatedData.messagesByChannelList?.[0] as any).messages[0]['scenarioLabel']}`;
        }
      }
    }
    // data spec 변경
    (updatedData as any)[name] = value;
    (updatedData as any).message =
      `${(updatedData as any)['scenarioId']};${(updatedData as any)['scenarioLabel']}`;

    // 변경된 데이터를 부모 컴포넌트로 전달
    if (id) onChange(id, updatedData);
  };

  const channelData = isDefault
    ? (formData as DefaultResponse)
    : (formData as ConditionalResponse).messagesByChannelList?.[0];
  const changeChannelData = isDefault
    ? (formData as DefaultResponse)
    : (formData as ConditionalResponse);

  return (
    <Box
      p={3}
      border={1}
      borderColor="grey.300"
      borderRadius={2}
      bgcolor="white"
      mt={1.25}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
        }}
        onClick={() => setOpen(!isOpen)}
      >
        <Typography variant="h6" fontWeight={600}>
          {isDefault ? 'Default answer' : `Conditional answer #${formNumber}`}
        </Typography>
        <Stack direction="row" alignItems="center">
          {!isDefault && (
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(id ?? '');
              }}
            >
              <DeleteOutlineIcon />
            </IconButton>
          )}
          <IconButton size="small">
            {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </Stack>
      </Box>
      <Divider sx={{ my: 1.5 }} />
      <Collapse in={isOpen}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          {/* <Stack direction="row" spacing={2} alignItems="center"> */}
          {!isDefault && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {registKeywords.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    // flexGrow: 1,
                    flexBasis: 'calc(25% - 16px)',
                    flexGrow: 1,
                  }}
                >
                  <TextField
                    name="pattern"
                    value={item.pattern}
                    onChange={(event) => handleKeywordsChange(event, index)}
                    label={
                      <Box
                        component="span"
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          fontSize: '0.9rem',
                        }}
                      >
                        Register Keyword
                        <Tooltip title="Keyword input." arrow>
                          <HelpOutlineIcon
                            sx={{
                              ml: 0.5,
                              fontSize: '1rem',
                              color: 'grey.500',
                            }}
                          />
                        </Tooltip>
                      </Box>
                    }
                    fullWidth
                    size="small"
                    placeholder="keyword"
                  />
                  {index < registKeywords.length - 1 && (
                    <FormControl size="small" sx={{ minWidth: 80 }}>
                      <Select
                        name="operator"
                        value={item.operator}
                        onChange={(event) => handleKeywordsChange(event, index)}
                      >
                        <MenuItem value="AND">AND</MenuItem>
                        <MenuItem value="OR">OR</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                </Box>
              ))}
            </Box>
          )}

          <Stack spacing={1}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="subtitle2" fontWeight={500}>
                Security Office
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                justifyContent="flex-end"
                mt={2}
              >
                {/* <Button variant="contained" onClick={() => {}}> ADD </Button> */}
              </Stack>
            </Box>
            <FormControl size="small" sx={{ minWidth: 80 }}>
              <Select
                name="securityOffice"
                value={''}
                onChange={(event) => handleSecurityOfficeChange(event, 0)}
              >
                <MenuItem value="1">1</MenuItem>
                <MenuItem value="2">2</MenuItem>
              </Select>
            </FormControl>
          </Stack>

          {isOptions && (
            <>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel id={`channel-label-${id}`}>
                  <Box
                    component="span"
                    sx={{ display: 'flex', alignItems: 'center' }}
                  >
                    Channel
                    <Tooltip
                      title="Channels not separately entered will be saved with default channel content."
                      arrow
                    >
                      <HelpOutlineIcon
                        sx={{ ml: 0.5, fontSize: '1rem', color: 'grey.500' }}
                      />
                    </Tooltip>
                  </Box>
                </InputLabel>
                <Select
                  name="channelCode"
                  label="Channel"
                  value={channelData?.channelCode}
                  onChange={handleChange}
                  labelId={`channel-label-${id}`}
                >
                  <MenuItem value="default">default</MenuItem>
                  {/* 다른 채널 코드 MenuItem 추가 가능 */}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Set answer type</InputLabel>
                <Select
                  name="type"
                  label="Set answer type"
                  value={channelData?.type}
                  onChange={handleChange}
                >
                  <MenuItem value="TEXT">TEXT</MenuItem>
                  {/* 다른 답변 타입 MenuItem 추가 가능 */}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel>Answer display method</InputLabel>
                <Select
                  name="receiveType"
                  label="Answer display method"
                  value={channelData?.receiveType}
                  onChange={handleChange}
                >
                  <MenuItem value="Sequential">Sequential</MenuItem>
                  {/* 다른 표시 방식 MenuItem 추가 가능 */}
                </Select>
              </FormControl>
            </>
          )}
          {/* </Stack> */}

          <Stack spacing={1}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="subtitle2" fontWeight={500}>
                Scenario ID
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                justifyContent="flex-end"
                mt={2}
              >
                {/* <Button variant="contained" onClick={() => {}}> ADD </Button> */}
              </Stack>
            </Box>
            <TextField
              name="scenarioId"
              value={changeChannelData?.scenarioId || ''}
              onChange={handleChange}
              fullWidth
              size="small"
              placeholder="Click to open the scenario Modal Popup."
              sx={{ cursor: 'pointer' }}
              onClick={() => setScenarioModalOpen(true)}
              InputProps={{
                readOnly: true,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="search category"
                      onClick={() => setScenarioModalOpen(true)}
                    >
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Stack>
          <Stack spacing={1}>
            <Typography variant="subtitle2" fontWeight={500}>
              Scenario Label *
            </Typography>
            <TextField
              name="scenarioLabel"
              value={changeChannelData?.scenarioLabel || ''}
              onChange={handleChange}
              fullWidth
              size="small"
              placeholder="Enter answer details."
            />
          </Stack>
        </Box>
      </Collapse>

      {/* 카테고리 선택 모달 */}
      <ScenarioModal
        open={isScenarioModalOpen}
        onClose={() => setScenarioModalOpen(false)}
        onSelect={(selected) => {
          const updatedData = JSON.parse(JSON.stringify(formData));
          if (isDefault) {
            // DefaultResponse일 경우
            // messages 배열과 첫번째 항목이 없을 경우를 대비해 초기화합니다.
            if (!updatedData.messages || updatedData.messages.length === 0) {
              updatedData.messages = [{ message: '' }];
            }
            updatedData.messages[0].scenarioId = selected.id;
            updatedData.messages[0].scenarioLabel = selected.name;
            updatedData.messages[0].message = `${selected.id};${selected.name}`;
          } else {
            // ConditionalResponse일 경우
            const messageList = (updatedData as ConditionalResponse)
              .messagesByChannelList?.[0];
            if (
              messageList !== undefined &&
              messageList.messages !== undefined
            ) {
              messageList.messages[0].scenarioId = selected.id;
              messageList.messages[0].scenarioLabel = selected.name;
              messageList.messages[0].message = `${selected.id};${selected.name}`;
            }
          }
          // console.log("선택 data =====>", id, updatedData);
          // data spec 변경으로 인한 수정 - default, conditional이 같도록 변경 됨.
          updatedData.scenarioId = selected.id;
          updatedData.scenarioLabel = selected.name;
          updatedData.message = `${selected.id};${selected.name}`;

          if (id) onChange(id, updatedData);
        }}
      />
    </Box>
  );
}

export default memo(KeywordAnswer);
