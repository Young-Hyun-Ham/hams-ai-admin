// src/pages/DtoCreate.tsx
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Container, Typography, Paper } from '@mui/material';

import { DtoForm } from '../[id]/form';
import { createDto } from '../services/dtoService';
import { CreateDtoPayload } from '../types/dto';

const DtoCreate = () => {
  const router = useRouter();
  // FIXME: Hardcoded tenant and stage IDs. These should be retrieved from a centralized state management or context.
  const tenId = '1000';
  const stgId = 'DEV';

  const handleCreate = async (data: CreateDtoPayload) => {
    try {
      await createDto(data, tenId, stgId);
      router.push(`/dataDictionary/dto`); // Redirect to the list page on success
    } catch (error) {
      console.error('Error creating DTO:', error);
      // Optionally, show an error message to the user
      alert('DTO 생성에 실패했습니다.');
    }
  };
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
          새 DTO 생성
        </Typography>
        <DtoForm onSubmit={handleCreate} />
      </Paper>
    </Container>
  );
};

export default DtoCreate;
