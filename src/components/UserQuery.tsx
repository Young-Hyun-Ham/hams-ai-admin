// @/components/UserQuery.tsx
'use client';

import {
  Box,
  Typography,
  Divider,
  Stack,
  TextField,
  Button,
  IconButton,
  InputAdornment,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { DataGrid, GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import { useEffect, useMemo, useState } from 'react';

import { UserQueryTable } from '@/lib/types/dialogTask';
import useAlert from '@/lib/hooks/useAlert';

interface UserQueryProps {
  queries: UserQueryTable[];
  onQueriesChange: React.Dispatch<React.SetStateAction<UserQueryTable[]>>;
}

export default function UserQuery({
  queries,
  onQueriesChange,
}: UserQueryProps) {
  const { showSnackbar } = useAlert();

  // DataGrid 행 데이터 상태
  const [queryRows, setQueryRows] = useState<UserQueryTable[]>([]);

  // query 검색 필드
  const [searchQueryText, setSearchQueryText] = useState('');
  // TextField의 현재 입력 값을 관리할 state
  const [currentQuery, setCurrentQuery] = useState('');
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });

  useEffect(() => {
    // 검색어가 없으면 부모의 데이터를 그대로 표시
    if (!searchQueryText.trim()) {
      setQueryRows(queries);
    }
  }, [queries]);

  const selectedIds = useMemo(() => {
    // '전체 선택' 상태일 때 (type: 'exclude', ids: 비어있음)
    // 현재 화면에 보이는 모든 행의 id를 반환
    if (selectionModel.type === 'exclude' && selectionModel.ids.size === 0) {
      return new Set(queryRows.map((row) => row.id));
    }
    // '부분 선택' 상태일 때
    // selectionModel.ids Set을 그대로 사용
    if (selectionModel.type === 'include') {
      return selectionModel.ids;
    }
    // '전체 선택' 후 일부 항목을 '선택 해제'했을 때
    if (selectionModel.type === 'exclude' && selectionModel.ids.size > 0) {
      const allIds = new Set(queryRows.map((row) => row.id));
      selectionModel.ids.forEach((id: any) => {
        allIds.delete(id);
      });
      return allIds;
    }
    // 기본값 (선택된 것 없음)
    return new Set();
  }, [selectionModel, queryRows]);

  // 쿼리 검색
  const handleSearch = () => {
    // 검색어가 비어있으면 필터를 초기화하고 원본 데이터를 보여줌
    if (!searchQueryText.trim()) {
      setQueryRows(queries);
      return;
    }

    // 항상 '원본' 데이터에서 필터링을 수행
    const filteredRows = queries.filter((row) =>
      row.sentence?.toLowerCase().includes(searchQueryText.toLowerCase()),
    );
    // 필터링된 결과를 화면에 보여줄 상태에 업데이트
    setQueryRows(filteredRows);
  };

  // ADD 버튼 클릭 시 실행될 핸들러 함수
  const handleAddQuery = () => {
    // 입력값이 없으면 아무것도 하지 않음
    if (!currentQuery.trim()) {
      return;
    }
    // 중복 체크
    if (queries.some((row) => row.sentence === currentQuery)) {
      showSnackbar('info', 'This is a registered user query.');
      return;
    }

    const newRow = {
      id: crypto.randomUUID(),
      sentence: currentQuery,
      main_sentence_yn: false,
    };

    // 기존 목록에 새 행을 추가하여 상태 업데이트
    setQueryRows((prevRows) => [...prevRows, newRow]);
    onQueriesChange((prevRows) => [...prevRows, newRow]);

    // 입력창 비우기
    setCurrentQuery('');
  };

  // 선택된 행들을 삭제하는 핸들러 함수
  const handleDeleteSelected = () => {
    // 1. useMemo로 계산된 selectedIds의 크기를 확인
    if (selectedIds.size === 0) {
      showSnackbar('info', 'Please select rows to delete.');
      return;
    }

    // 2. filter 조건에서 selectedIds.has()를 사용
    onQueriesChange((prevRows) =>
      prevRows.filter((row) => !selectedIds.has(row.id)),
    );
    setQueryRows((prevRows) =>
      prevRows.filter((row) => !selectedIds.has(row.id)),
    );

    // 3. 삭제 후 선택 상태를 다시 초기 객체 형태로 리셋
    setSelectionModel({ type: 'include', ids: new Set() });
  };

  // 삭제 버튼 클릭 시 실행될 핸들러 함수
  const handleDeleteQuery = (id: string) => {
    // id가 일치하지 않는 행들만 남겨서 상태 업데이트
    setQueryRows((prevRows) => prevRows.filter((row) => row.id !== id));
    onQueriesChange((prevRows) => prevRows.filter((row) => row.id !== id));
  };

  // 핀 버튼 클릭 시 실행될 핸들러 함수
  const handleTogglePin = (id: string) => {
    // map을 사용하여 id가 일치하는 행의 main_sentence_yn 값만 반전시킵니다.
    const updateRows = (rows: UserQueryTable[]) =>
      rows.map((row) =>
        row.id === id
          ? { ...row, main_sentence_yn: !row.main_sentence_yn }
          : row,
      );

    onQueriesChange((prevRows) => updateRows(prevRows));
    setQueryRows((prevRows) => updateRows(prevRows));
  };

  // DataGrid 컬럼 정의
  const columns: GridColDef[] = [
    {
      field: 'sentence',
      headerName: 'All queries',
      flex: 1,
      align: 'center',
      sortable: false,
    },
    {
      field: 'actions',
      headerName: 'Delete selected',
      width: 100,
      sortable: false,
      align: 'center',
      headerAlign: 'center',
      disableColumnMenu: true,
      renderHeader: () => (
        <Button
          size="small"
          onClick={handleDeleteSelected}
          sx={{
            fontWeight: 'bold',
            // [추가] 폰트 크기를 작게 조절
            fontSize: '0.75rem',
            // [추가] 줄 간격을 조절하여 두 줄 텍스트가 자연스럽게 보이도록
            lineHeight: 1.2,
            // [추가] 텍스트를 중앙 정렬
            textAlign: 'center',
          }}
        >
          <div>
            Delete
            <br />
            Selected
          </div>
        </Button>
      ),
      renderCell: (params) => (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // 행 전체 클릭 방지
              handleTogglePin(params.row.id);
            }}
            aria-label="toggle pin"
          >
            {/* mainSentenceYn 값에 따라 다른 아이콘 표시 */}
            {params.row.main_sentence_yn ? (
              <PushPinIcon color="primary" />
            ) : (
              <PushPinOutlinedIcon />
            )}
          </IconButton>
          <IconButton
            onClick={(e) => {
              e.stopPropagation(); // 행 전체가 클릭되는 것을 방지
              handleDeleteQuery(params.row.id);
            }}
            aria-label="delete"
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <>
      <Typography variant="h6" fontWeight={600} mb={1}>
        User Query
      </Typography>
      <Divider />
      <Stack direction="row" spacing={1} mt={2} mb={2}>
        <TextField
          fullWidth
          size="small"
          value={currentQuery}
          onChange={(e) => setCurrentQuery(e.target.value)}
          placeholder="Please enter the query."
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddQuery();
            }
          }}
        />
        <Button variant="outlined" onClick={handleAddQuery}>
          ADD
        </Button>
        <TextField
          name="searchQueryText"
          value={searchQueryText}
          onChange={(e) => {
            setSearchQueryText(e.target.value);
          }}
          fullWidth
          size="small"
          placeholder="Search when you enter Enter."
          sx={{ minWidth: '200px', width: '500px' }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton aria-label="search category" onClick={handleSearch}>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Stack>
      <Box sx={{ height: 250, width: '100%' }}>
        <DataGrid
          rows={queryRows}
          columns={columns}
          checkboxSelection
          rowSelectionModel={selectionModel}
          onRowSelectionModelChange={(newSelectionModel) => {
            setSelectionModel(newSelectionModel);
          }}
          hideFooter
        />
      </Box>
    </>
  );
}
