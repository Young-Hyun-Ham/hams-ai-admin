// src/pages/DtoList.tsx
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  TablePagination,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { Edit, Delete, Add, Search } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

import { getDtos, deleteDto } from './services/dtoService';
import { Dto } from './types/dto';

const DtoList = () => {
  const [dtos, setDtos] = useState<Dto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  // FIXME: Hardcoded tenant and stage IDs. These should be retrieved from a centralized state management or context.
  const tenId = '1000';
  const stgId = 'DEV';

  // Filter states
  const [dtoIdFilter, setDtoIdFilter] = useState('');
  const [dtoNameFilter, setDtoNameFilter] = useState('');
  const [descriptionFilter, setDescriptionFilter] = useState('');
  const [useYnFilter, setUseYnFilter] = useState<'Y' | 'N' | ''>('');

  // 숫자만 입력 허용하는 핸들러
  const handleDtoIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // 숫자만 허용 (빈 문자열도 허용)
    if (value === '' || /^\d+$/.test(value)) {
      setDtoIdFilter(value);
    }
  };

  const fetchDtos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getDtos({
        skip: page * rowsPerPage,
        limit: rowsPerPage,
        tenId: tenId,
        stgId: stgId,
        dto_id: dtoIdFilter || undefined,
        dto_name: dtoNameFilter || undefined,
        description: descriptionFilter || undefined,
        use_yn: useYnFilter || undefined,
      } as any); // Use inline type assertion
      setDtos(response.dtos || []);
      setTotalItems(response.total || 0);
    } catch (err) {
      setError('데이터를 가져오는 중 오류가 발생했습니다.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [
    page,
    rowsPerPage,
    tenId,
    stgId,
    dtoIdFilter,
    dtoNameFilter,
    descriptionFilter,
    useYnFilter,
  ]);

  // 검색 버튼 클릭 시 page를 0으로 초기화하고 fetchDtos를 호출
  const handleSearch = () => {
    setPage(0);
    // fetchDtos will be called by useEffect when page changes
  };

  useEffect(() => {
    fetchDtos();
  }, [fetchDtos, page, rowsPerPage]);

  const handleDelete = async (id: number) => {
    // id 타입을 number로 수정
    if (window.confirm('이 DTO를 정말로 삭제하시겠습니까?')) {
      try {
        await deleteDto(id, tenId, stgId);
        // Refresh the list after deletion
        fetchDtos();
      } catch (error) {
        console.error('Error deleting DTO:', error);
        alert('DTO 삭제 중 오류가 발생했습니다.');
      }
    }
  };

  const handleEdit = (id: number) => {
    // id 타입을 number로 수정
    router.push(`/dataDictionary/dto/${id}`);
  };

  const handleCreate = () => {
    router.push('/dataDictionary/dto/create');
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" sx={{ my: 3 }}>
        DTO 관리
      </Typography>
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            alignItems: 'center',
          }}
        >
          <TextField
            label="DTO ID"
            type="number"
            value={dtoIdFilter}
            onChange={handleDtoIdChange}
            inputProps={{
              min: 0,
              step: 1,
            }}
            sx={{ flex: '1 1 150px' }}
          />
          <TextField
            label="DTO 이름"
            value={dtoNameFilter}
            onChange={(e) => setDtoNameFilter(e.target.value)}
            sx={{ flex: '1 1 150px' }}
          />
          <TextField
            label="설명"
            value={descriptionFilter}
            onChange={(e) => setDescriptionFilter(e.target.value)}
            sx={{ flex: '1 1 150px' }}
          />
          <FormControl sx={{ flex: '1 1 120px', minWidth: 120 }}>
            <InputLabel>사용 여부</InputLabel>
            <Select
              value={useYnFilter}
              label="사용 여부"
              onChange={(e) => setUseYnFilter(e.target.value as 'Y' | 'N' | '')}
            >
              <MenuItem value="">
                <em>전체</em>
              </MenuItem>
              <MenuItem value="Y">Y</MenuItem>
              <MenuItem value="N">N</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<Search />}
            onClick={handleSearch}
            sx={{ flex: '0 0 auto' }}
          >
            검색
          </Button>
        </Box>
      </Paper>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          my: 3,
        }}
      >
        <Typography variant="h6">DTO 목록</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={handleCreate}>
          새 DTO 생성
        </Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>DTO 이름</TableCell>
              <TableCell>설명</TableCell>
              <TableCell>사용 여부</TableCell>
              <TableCell align="right">작업</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  <CircularProgress size={32} />
                </TableCell>
              </TableRow>
            ) : dtos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  데이터가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              dtos.map((dto) => (
                <TableRow key={dto.dto_id}>
                  <TableCell>{dto.dto_id}</TableCell>
                  <TableCell>{dto.dto_name}</TableCell>
                  <TableCell>{dto.description}</TableCell>
                  <TableCell>{dto.use_yn}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      onClick={() => handleEdit(dto.dto_id)}
                      color="primary"
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(dto.dto_id)}
                      color="error"
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={totalItems}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Container>
  );
};

export default DtoList;
