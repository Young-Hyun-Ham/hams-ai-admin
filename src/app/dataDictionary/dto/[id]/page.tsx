// src/pages/DtoEdit.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Container,
  Typography,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';

import { DtoForm } from './form';
import { getDto, updateDto } from '../services/dtoService';
import { Dto, CreateDtoPayload } from '../types/dto';

const DtoEdit = () => {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [dto, setDto] = useState<Dto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // FIXME: Hardcoded tenant and stage IDs. These should be retrieved from a centralized state management or context.
  const tenId = '1000';
  const stgId = 'DEV';

  useEffect(() => {
    const fetchDto = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await getDto(parseInt(id, 10), tenId, stgId);
        setDto(data);
      } catch (err) {
        setError('DTO를 불러오는 데 실패했습니다.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDto();
  }, [id, tenId, stgId]);

  const handleEdit = async (data: CreateDtoPayload) => {
    if (!id) return;
    try {
      await updateDto(parseInt(id, 10), data, tenId, stgId);
      router.push(`/dataDictionary/dto`); // Redirect on success
    } catch (error) {
      console.error('Error updating DTO:', error);
      alert('DTO 수정에 실패했습니다.');
    }
  };

  if (loading) {
    return <CircularProgress />;
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  return (
    <Container
      maxWidth="md"
      sx={{
        height: '100vh',
        overflow: 'auto',
        py: 2,
      }}
    >
      <Paper sx={{ p: 3, mt: 3, mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          DTO 수정
        </Typography>
        {dto ? (
          <DtoForm initialData={dto} onSubmit={handleEdit} />
        ) : (
          <Alert severity="info">DTO 데이터를 불러오는 중입니다...</Alert>
        )}
      </Paper>
    </Container>
  );
};

export default DtoEdit;
