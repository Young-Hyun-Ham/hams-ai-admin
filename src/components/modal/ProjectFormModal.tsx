// @/components/modal/ProjectFormModal.tsx
'use client';

import { useEffect, useState } from 'react';
import {
  Modal,
  Box,
  Typography,
  IconButton,
  TextField,
  Select,
  MenuItem,
  Slider,
  RadioGroup,
  FormControlLabel,
  Radio,
  Button,
  Stack,
  SelectChangeEvent,
  Snackbar,
  CircularProgress,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import HubIcon from '@mui/icons-material/Hub';

import { ProjectTable } from '@/lib/types/project';
import useAlert from '@/lib/hooks/useAlert';
import apiClient from '@/lib/api/apiClient';

// Modal 컴포넌트가 받을 props 타입 정의
interface ProjectFormtModalProps {
  open: boolean;
  selectedId: string;
  onClose: () => void;
  onSubmit: (data: ProjectTable) => void;
}

// 모달창 스타일
const style = {
  position: 'absolute' as const,
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 800,
  bgcolor: 'background.paper',
  borderRadius: 2,
  boxShadow: 24,
  p: 4,
  outline: 'none',
};

const initialState: ProjectTable = {
  ten_id: '1000',
  stg_id: 'DEV',
  modeType: 'C',
  name: '',
  owner_name: '담당자',
  summary: '',
  greeting_channel: 'default',
  greeting_msg: '',
  fallback_channel: 'default',
  fallback_msg: '',
  sim_threshold: 0.85,
  project_status: 'in-development',
  created_at: '',
  updated_at: '',
  greeting_messages: [],
  fallback_messages: [],
};

export default function ProjectFormModal({
  open,
  selectedId,
  onClose,
  onSubmit,
}: ProjectFormtModalProps) {
  const { showSnackbar, showConfirm } = useAlert();

  // 각 입력 필드의 상태 관리
  // const [similarity, setSimilarity] = useState<number>(0.85);
  const [projectStatus, setProjectStatus] = useState('in-development');

  const [formData, setFormData] = useState<ProjectTable>(initialState);
  const [isLoading, setLoading] = useState<boolean>(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  useEffect(() => {
    const getProject = async () => {
      setLoading(true);
      try {
        const resData: ProjectTable = await apiClient.get(
          `/chat/project/${selectedId}`,
        );

        resData.modeType = 'U';
        resData.owner_name = '담당자';
        resData.project_status = 'in-development';
        resData.greeting_msg =
          resData.greeting_messages?.[0]?.messages?.[0]?.message ||
          initialState.greeting_msg;
        resData.greeting_channel =
          resData.greeting_messages?.[0]?.channelCode ||
          initialState.greeting_channel;
        resData.fallback_msg =
          resData.fallback_messages?.[0]?.messages?.[0]?.message ||
          initialState.fallback_msg;
        resData.fallback_channel =
          resData.fallback_messages?.[0]?.channelCode ||
          initialState.fallback_channel;

        setFormData(resData);
      } catch (e) {
        showSnackbar('error', `error: ${e}`);
      } finally {
        setLoading(false);
      }
    };
    if (selectedId) {
      getProject();
    }
  }, [selectedId]);

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSliderChange = (event: Event, newValue: number) => {
    setFormData((prev) => ({
      ...prev,
      sim_threshold: newValue as number,
    }));
  };

  const handleSubmit = async () => {
    await showConfirm(
      formData.modeType === 'C' ? '등록 확인' : '저장 확인',
      `${formData.modeType === 'C' ? '등록' : '저장'} 하시겠습니까?`,
    ).then((isConfirmed) => {
      if (isConfirmed) {
        formData.owner_name = projectStatus;
        formData.project_status = projectStatus;
        onSubmit(formData);
        onClose();
      }
    });
  };

  const handleCancel = () => {
    setFormData(initialState); // Reset form on cancel
    onClose();
  };

  if (isLoading) return;

  return (
    <Modal open={open} onClose={handleCancel}>
      <Box sx={style}>
        {/* 헤더 */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <HubIcon color="success" sx={{ fontSize: 32 }} />
          <Typography
            variant="h6"
            component="h2"
            sx={{ flexGrow: 1, textAlign: 'center' }}
          >
            {formData.modeType === 'U' ? 'Save' : ' Add'} Project
          </Typography>
          <IconButton onClick={onClose} aria-label="close">
            <CloseIcon />
          </IconButton>
        </Stack>

        {/* 폼 영역 */}
        <Stack spacing={2.5}>
          {/* Tentent ID */}
          {!['U', 'R'].includes(formData.modeType) && (
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography sx={{ width: 150, fontWeight: 500 }}>
                Tentent ID *
              </Typography>
              <TextField
                fullWidth
                size="small"
                name="ten_id"
                value={formData.ten_id}
                onChange={handleChange}
                placeholder="Please enter the tentent id."
              />
            </Stack>
          )}

          {/* Stage ID */}
          {!['U', 'R'].includes(formData.modeType) && (
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography sx={{ width: 150, fontWeight: 500 }}>
                Stage ID *
              </Typography>
              <TextField
                fullWidth
                size="small"
                name="stg_id"
                value={formData.stg_id}
                onChange={handleChange}
                placeholder="Please enter the stage id."
                disabled={['U', 'R'].includes(formData.modeType) ? true : false}
              />
            </Stack>
          )}

          {/* Project Name */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500 }}>
              Project Name *
            </Typography>
            <TextField
              fullWidth
              size="small"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Please enter the project name."
            />
          </Stack>

          {/* Project Description */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500 }}>
              Project Description
            </Typography>
            <TextField
              fullWidth
              size="small"
              name="summary"
              value={formData.summary}
              onChange={handleChange}
              placeholder="Please enter the project description."
            />
          </Stack>

          {/* Owner Name */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500 }}>
              Owner Name *
            </Typography>
            <TextField
              fullWidth
              size="small"
              name="owner_name"
              value={formData.owner_name}
              onChange={handleChange}
              placeholder="Ex) Cloud Planning Team - Hong Gil Dong"
              disabled={['U', 'R'].includes(formData.modeType) ? true : false}
            />
          </Stack>

          {/* Greeting Message */}
          <Stack direction="row" alignItems="flex-start" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500, pt: 1 }}>
              Greeting Message *
            </Typography>
            <Stack spacing={1} sx={{ width: '100%' }}>
              <Select
                name="greeting_channel"
                value={formData.greeting_channel}
                defaultValue="default"
                onChange={handleSelectChange}
                size="small"
              >
                <MenuItem value="default">default</MenuItem>
              </Select>
              <TextField
                multiline
                rows={3}
                fullWidth
                name="greeting_msg"
                value={formData.greeting_msg}
                onChange={handleChange}
                placeholder="Please enter the greeting message."
              />
            </Stack>
          </Stack>

          {/* Fallback Message */}
          <Stack direction="row" alignItems="flex-start" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500, pt: 1 }}>
              Fallback Message *
            </Typography>
            <Stack spacing={1} sx={{ width: '100%' }}>
              <Select
                name="fallback_channel"
                value={formData.fallback_channel}
                defaultValue="default"
                onChange={handleSelectChange}
                size="small"
              >
                <MenuItem value="default">default</MenuItem>
              </Select>
              <TextField
                multiline
                rows={3}
                fullWidth
                name="fallback_msg"
                value={formData.fallback_msg}
                onChange={handleChange}
                placeholder="Please enter the fallback message."
              />
            </Stack>
          </Stack>

          {/* Similarity Threshold */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500 }}>
              Similarity Threshold
            </Typography>
            <Stack
              direction="row"
              alignItems="center"
              spacing={2}
              sx={{ width: '100%' }}
            >
              <Typography>0</Typography>
              <Slider
                value={formData.sim_threshold}
                onChange={handleSliderChange}
                aria-labelledby="similarity-slider"
                valueLabelDisplay="auto"
                step={0.01}
                min={0}
                max={1}
              />
              <Typography>1</Typography>
            </Stack>
          </Stack>

          {/* Project Status */}
          <Stack direction="row" alignItems="center" spacing={2}>
            <Typography sx={{ width: 150, fontWeight: 500 }}>
              Project Status
            </Typography>
            <RadioGroup
              row
              value={projectStatus}
              onChange={(e) => setProjectStatus(e.target.value)}
            >
              <FormControlLabel
                value="in-development"
                control={<Radio size="small" />}
                label="In Development"
              />
              <FormControlLabel
                value="pending"
                control={<Radio size="small" />}
                label="Pending"
              />
              <FormControlLabel
                value="active"
                control={<Radio size="small" />}
                label="Active"
              />
              <FormControlLabel
                value="inactive"
                control={<Radio size="small" />}
                label="Inactive"
              />
            </RadioGroup>
          </Stack>
        </Stack>

        {/* 푸터 버튼 */}
        <Stack direction="row" justifyContent="center" spacing={2} mt={4}>
          <Button variant="outlined" onClick={handleCancel} sx={{ width: 120 }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            sx={{ width: 120, color: 'white', backgroundColor: '#1e295a' }}
          >
            {formData.modeType === 'U' ? 'Save' : ' Add'}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}
