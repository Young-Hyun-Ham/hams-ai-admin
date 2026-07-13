import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Collapse,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { COLORS } from '@/lib/theme';
import { useStreamStore, useFeedbackStore } from '../store';
import { SavedFeedbackData } from '../store/useFeedbackStore';
import { Option } from '@/lib/types/commonCode';
import {
  AgentAnswerSource,
  AnalysisLogReq,
  ApiAnswerSource,
} from '@/lib/types/chat_v2';
import useAlert from '@/lib/hooks/useAlert';
import { chatService } from '@/lib/api/services/chatRetrievalService';

interface NotOkayPanelProps {
  convId: string;
  chatId: string;
  agentSource: AgentAnswerSource;
  question: string;
  isExpanded: boolean;
  onClose: () => void;
  answerSeq: number;
}

export default function NotOkayPanel({
  convId,
  chatId,
  agentSource,
  question,
  isExpanded,
  onClose,
  answerSeq,
}: NotOkayPanelProps) {
  const { t } = useTranslation();
  const { showAlert, showSnackbar } = useAlert();
  const [author, setAuthor] = useState<string>('');
  const [authorError, setAuthorError] = useState<boolean>(false);
  const [errorType, setErrorType] = useState<string>('DATA');
  const [requestDetails, setRequestDetails] = useState<string>('');
  const [customerService, setCustomerService] = useState<string>('');
  const [module, setModule] = useState<string>('');
  const [assignee, setAssignee] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const isRestoringRef = useRef(false);
  const setIsLoading = useStreamStore((s) => s.setIsLoading);

  const {
    errorTypeOptions,
    streamOptions,
    isLoadingDropdowns,
    streamMasterData,
    fetchDropdownOptions,
    setSavedFeedback,
    getSavedFeedback,
  } = useFeedbackStore();

  const derivedModuleOptions = React.useMemo(() => {
    if (!streamMasterData) return [];
    return streamMasterData.sub_codes?.[customerService] || [];
  }, [streamMasterData, customerService]);

  useEffect(() => {
    if (isExpanded) {
      fetchDropdownOptions();
      // Load previously saved feedback if exists
      const savedFeedback = getSavedFeedback(convId, chatId, answerSeq);
      if (savedFeedback) {
        setIsSaved(true);
        isRestoringRef.current = true;
        setAuthor(savedFeedback.author);
        setErrorType(savedFeedback.errorType);
        setRequestDetails(savedFeedback.requestDetails);
        setCustomerService(savedFeedback.customerService);
        setModule(savedFeedback.module);
        setAssignee(savedFeedback.assignee);
      } else {
        const fetchRemoteFeedback = async () => {
          setIsLoading(true);
          try {
            const resp = await chatService.getAnalysisLog(
              convId,
              chatId,
              answerSeq,
            );
            if (resp && resp.ui_input) {
              setIsSaved(true);
              isRestoringRef.current = true;
              setAuthor(resp.author?.user_id || '');
              setErrorType(resp.ui_input.issu_tp_cd || 'DATA');
              setRequestDetails(resp.ui_input.chk_req_cntn || '');
              setCustomerService(resp.ui_input.strm_cd || '');
              setModule(resp.ui_input.mod_cd || '');
              setAssignee(resp.ui_input.pic_nm || '');

              // Optionally save it to store so we don't fetch it again
              setSavedFeedback(convId, chatId, answerSeq, {
                author: resp.author?.user_id || '',
                errorType: resp.ui_input.issu_tp_cd || 'DATA',
                requestDetails: resp.ui_input.chk_req_cntn || '',
                customerService: resp.ui_input.strm_cd || '',
                module: resp.ui_input.mod_cd || '',
                assignee: resp.ui_input.pic_nm || '',
              });

              return;
            }
          } catch (e) {
            console.error('Failed to fetch remote feedback', e);
          } finally {
            setIsLoading(false);
          }

          // Fallback to getting author from localstorage
          const storageData = localStorage.getItem('auth-storage');
          if (storageData) {
            const parsedData = JSON.parse(storageData);
            const userId = parsedData?.state?.user?.id;
            if (userId) setAuthor(userId);
          }
        };
        fetchRemoteFeedback();
      }
    }
  }, [
    isExpanded,
    fetchDropdownOptions,
    getSavedFeedback,
    setSavedFeedback, // added dependency
    convId,
    chatId,
    agentSource.inttId,
    setIsLoading, // added dependency
  ]);

  const MAX_CHARS = 4000;

  const handleClear = () => {
    const storageData = localStorage.getItem('auth-storage');
    if (storageData) {
      const parsedData = JSON.parse(storageData);
      const userId = parsedData?.state?.user?.id;
      if (userId) setAuthor(userId);
    }
    setErrorType('DATA');
    setRequestDetails('');
    setCustomerService('');
    setModule('');
    setAssignee('');
  };

  const validate = useCallback(() => {
    let isValid = true;
    if (!author.trim()) {
      setAuthorError(true);
      isValid = false;
      showAlert('error', t('Validation error'), t('Author must not be empty.'));
    } else if (!errorType) {
      isValid = false;
      showAlert(
        'error',
        t('Validation error'),
        t('Please select the item you are dissatisfied with.'),
      );
    }
    return isValid;
  }, [author, errorType, showAlert, t]);

  const handleSave = useCallback(async () => {
    try {
      if (!validate()) {
        return;
      }
      setIsLoading(true);
      const apiAnswerSource = agentSource.responses[0] as ApiAnswerSource;
      const data: AnalysisLogReq = {
        message_info: {
          conv_id: convId,
          conv_msg_id: chatId,
          answer_seq: answerSeq,
        },
        author: {
          user_id: author,
          user_name: author,
        },
        ui_input: {
          issu_tp_cd: errorType,
          issu_tp_nm:
            errorTypeOptions.find((item) => item.value == errorType)?.label ??
            '',
          chk_req_cntn: requestDetails,
          strm_cd: customerService,
          strm_nm:
            streamOptions.find((item) => item.value == customerService)
              ?.label ?? '',
          mod_cd: module,
          mod_nm:
            derivedModuleOptions.find((item) => item.value == module)?.label ??
            '',
          pic_nm: assignee,
        },
        tracking: {
          intent_id: agentSource.inttId,
          main_quest_cntn: apiAnswerSource.specificFields.mainQuestion,
          primary_api_defn_id:
            apiAnswerSource.specificFields.api_defn_id ??
            apiAnswerSource.unitId,
          primary_api_url: apiAnswerSource.specificFields.endpoint,
        },
        conversation: {
          req_qry_cntn: question,
          ans_cntn: apiAnswerSource.responsePerUnit,
        },
      };
      await chatService.insertAnalysisLog(data);
      // Save feedback data to store for future reload
      const feedbackData: SavedFeedbackData = {
        author,
        errorType,
        requestDetails,
        customerService,
        module,
        assignee,
      };
      setSavedFeedback(convId, chatId, answerSeq, feedbackData);
      setIsSaved(true);
      showSnackbar('success', t('Save successfully'));
    } catch (e) {
      showSnackbar('error', t('Save failed. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  }, [
    agentSource.inttId,
    agentSource.response,
    agentSource.responses,
    convId,
    chatId,
    question,
    assignee,
    author,
    customerService,
    errorType,
    errorTypeOptions,
    module,
    derivedModuleOptions,
    requestDetails,
    setIsLoading,
    setSavedFeedback,
    showSnackbar,
    streamOptions,
    t,
    validate,
  ]);

  const inputHeightStyle = {
    '& .MuiOutlinedInput-root': {
      height: 24,
      display: 'flex',
      alignItems: 'center',
      backgroundColor: 'white',
    },
    '& .MuiOutlinedInput-input': {
      padding: '0px 12px',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      boxSizing: 'border-box',
    },
    '& .MuiSelect-select': {
      paddingTop: '0px !important',
      paddingBottom: '0px !important',
      paddingLeft: '12px !important',
      paddingRight: '32px !important',
    },
    '& .MuiInputLabel-root': {
      transform: 'translate(14px, 6px) scale(1) !important', // Center properly when un-shrunk
    },
    '& .MuiInputLabel-root.MuiInputLabel-shrink': {
      transform: 'translate(14px, -9px) scale(0.85) !important', // Float position
    },
  };

  useEffect(() => {
    if (!streamMasterData) return;
    // Skip module reset when restoring saved feedback
    if (isRestoringRef.current) {
      isRestoringRef.current = false;
      return;
    }
    setModule('');
  }, [streamMasterData, customerService]);

  return (
    <Collapse in={isExpanded} unmountOnExit>
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={1.5}
        bgcolor={'#ffffff'}
        boxShadow={'0px 4px 12px rgba(0, 0, 0, 0.05)'}
        sx={{
          mt: 1.5,
          p: 2.5,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: -6,
            left: 24,
            width: 12,
            height: 12,
            bgcolor: '#ffffff',
            borderTop: 1,
            borderLeft: 1,
            borderColor: COLORS.blueGrey[100],
            transform: 'rotate(45deg)',
          },
        }}
      >
        <Stack spacing={2.5}>
          <Box display={'flex'} flexWrap={'wrap'} gap={2} alignItems={'center'}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                flex: 1,
                minWidth: 240,
                width: '100%',
              }}
            >
              <Typography
                sx={{ color: '#ef5350', fontSize: 12, fontWeight: 'bold' }}
              >
                *
              </Typography>
              <Typography
                sx={{
                  whiteSpace: 'nowrap',
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.blueGrey[700],
                  width: 100,
                }}
              >
                {t('Author')}
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={author}
                error={authorError}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  if (authorError) setAuthorError(false);
                }}
                placeholder={t('Enter Logged-in ID')}
                sx={{ ...inputHeightStyle }}
                InputProps={{ style: { fontSize: 12, borderRadius: '4px' } }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                flex: 1.5,
                minWidth: 240,
                width: '100%',
              }}
            >
              <Typography
                sx={{ color: '#ef5350', fontSize: 12, fontWeight: 'bold' }}
              >
                *
              </Typography>
              <Typography
                sx={{
                  whiteSpace: 'nowrap',
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.blueGrey[700],
                  width: 120,
                }}
              >
                {t('Data Error Type')}
              </Typography>
              <FormControl size="small" fullWidth sx={{ ...inputHeightStyle }}>
                <Select
                  value={errorType}
                  onChange={(e: SelectChangeEvent) =>
                    setErrorType(e.target.value)
                  }
                  displayEmpty
                  sx={{ fontSize: 12, borderRadius: '4px' }}
                >
                  {isLoadingDropdowns ? (
                    <MenuItem value="DATA" sx={{ fontSize: 12 }}>
                      {t('Loading')}...
                    </MenuItem>
                  ) : (
                    errorTypeOptions.map((opt) => (
                      <MenuItem
                        key={opt.value}
                        value={opt.value}
                        sx={{ fontSize: 12 }}
                      >
                        {opt.label}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>
          </Box>

          <TextField
            multiline
            rows={2}
            fullWidth
            variant="outlined"
            placeholder={t(
              'Enter the data location of the intended question so that the accurate API can be found\n(Example: Enter input value 00 in screen T 0000 and click the Search button)',
            )}
            value={requestDetails}
            onChange={(e) => setRequestDetails(e.target.value)}
            slotProps={{
              htmlInput: { maxLength: MAX_CHARS },
            }}
            InputProps={{ style: { fontSize: 12, borderRadius: '4px' } }}
          />

          <Box
            display={'flex'}
            flexWrap={'wrap'}
            gap={1.5}
            alignItems={'center'}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flex: 1,
                minWidth: 150,
                width: '100%',
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.blueGrey[700],
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Stream')}
              </Typography>
              <FormControl size="small" fullWidth sx={{ ...inputHeightStyle }}>
                <Select
                  value={customerService}
                  displayEmpty
                  onChange={(e: SelectChangeEvent) =>
                    setCustomerService(e.target.value)
                  }
                  sx={{ fontSize: 12, borderRadius: '4px' }}
                >
                  <MenuItem value="" disabled sx={{ fontSize: 12 }}>
                    {t('Stream')}
                  </MenuItem>
                  {isLoadingDropdowns
                    ? null
                    : streamOptions.map((opt) => (
                        <MenuItem
                          key={opt.value}
                          value={opt.value}
                          sx={{ fontSize: 12 }}
                        >
                          {opt.label}
                        </MenuItem>
                      ))}
                </Select>
              </FormControl>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flex: 1,
                minWidth: 150,
                width: '100%',
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.blueGrey[700],
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Module')}
              </Typography>
              <FormControl size="small" fullWidth sx={{ ...inputHeightStyle }}>
                <Select
                  value={module}
                  displayEmpty
                  onChange={(e: SelectChangeEvent) => setModule(e.target.value)}
                  sx={{ fontSize: 12, borderRadius: '4px' }}
                >
                  <MenuItem value="" disabled sx={{ fontSize: 12 }}>
                    {t('Module')}
                  </MenuItem>
                  {isLoadingDropdowns
                    ? null
                    : derivedModuleOptions.map((opt) => (
                        <MenuItem
                          key={opt.value}
                          value={opt.value}
                          sx={{ fontSize: 12 }}
                        >
                          {opt.label}
                        </MenuItem>
                      ))}
                </Select>
              </FormControl>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flex: 1,
                minWidth: 150,
                width: '100%',
              }}
            >
              <Typography
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.blueGrey[700],
                  whiteSpace: 'nowrap',
                }}
              >
                {t('Assignee')}
              </Typography>
              <TextField
                size="small"
                fullWidth
                sx={{ ...inputHeightStyle }}
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder={t('Assignee')}
                InputProps={{ style: { fontSize: 12, borderRadius: '4px' } }}
              />
            </Box>

            <Button
              variant="contained"
              onClick={handleSave}
              disabled={isSaved}
              sx={{
                height: 24,
                color: '#fff',
                bgcolor: COLORS.primary.main,
                textTransform: 'none',
                px: 4,
                borderRadius: '4px',
                boxShadow: 'none',
                fontWeight: 600,
                fontSize: 12,
                '&:hover': {
                  bgcolor: COLORS.primary.dark,
                  boxShadow: 'none',
                },
              }}
            >
              {t('SAVE')}
            </Button>
          </Box>
        </Stack>
      </Box>
    </Collapse>
  );
}
