'use client';
import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Pagination,
  Chip,
  Portal,
  Stack,
  Backdrop,
  SelectChangeEvent,
} from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { Add, RestartAlt } from '@mui/icons-material';
import { blueGrey, grey } from '@mui/material/colors';
import { useTranslation } from 'react-i18next';

import { useDebounce } from '../../../hooks/useDebounce';
import RelatedWordPanel from './components/RelatedWordPanel';

import { tagService } from '@/lib/api/services/tagService';
import { COLORS } from '@/lib/theme';
import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';

interface TagItem {
  dmn_tag_id: string;
  dmn_tag_nm: string;
  dmn_tag_des: string;
  par_dmn_tag_id?: string | null;
  par_tag_nm?: string;
  related_word?: string | number;
  dmn_tag_synm_seq?: number;
  synm_tp_cd?: string;
  isEdited?: boolean;
  isNew?: boolean;
}

/** Main page for managing glossary / term dictionary */
export default function TermDictionaryPage() {
  const { t: trans } = useTranslation(); // i18n
  // ---------- DATA STATE ----------
  const [tags, setTags] = useState<TagItem[]>([]);
  const [newTags, setNewTags] = useState<TagItem[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [synonymChanges, setSynonymChanges] = useState({
    create: [] as any[],
    update: [] as any[],
    delete: [] as any[],
  });

  // ---------- UI STATE ----------
  const [loading, setLoading] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [editingCell, setEditingCell] = useState<{
    id: string;
    field: string;
  } | null>(null);
  const [isSaveEnabled, setIsSaveEnabled] = useState(false);

  // ---------- SEARCH & PAGINATION ----------
  const [typeFilter, setTypeFilter] = useState('main');
  const [typeOpntions, setTypeOpntions] = useState([
    { label: 'All', value: 'all' },
    { label: 'Main Word', value: 'main' },
    { label: 'Parent Word', value: 'parent' },
    { label: 'Related Word', value: 'related' },
  ]);
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize] = useState(15);
  const [totalCount, setTotalCount] = useState(0);

  // ---------- DIALOG STATE ----------
  const [confirmDelete, setConfirmDelete] = useState<TagItem | null>(null);
  const [connectDialogOpen, setConnectDialogOpen] = useState(false);
  const [connectTarget, setConnectTarget] = useState<TagItem | null>(null);
  const [connectSearch, setConnectSearch] = useState('');
  const debouncedSearch = useDebounce(connectSearch, 1000); // delay dialog 1s
  const [connectList, setConnectList] = useState<TagItem[]>([]);
  const [connectLoading, setConnectLoading] = useState(false);

  // ---------- HELPERS ----------
  const makeRowKey = (t: TagItem) =>
    `${t.dmn_tag_id}_${t.dmn_tag_synm_seq ?? 0}`;

  // ---------- FETCH TAG LIST ----------
  const handleSearch = async (pageNum = 1) => {
    // Reset all edit-related states before fetching new data
    setNewTags([]);
    setDeletedIds([]);
    setSynonymChanges({ create: [], update: [], delete: [] });
    setEditingCell(null);
    setExpandedRow(null);
    setIsSaveEnabled(false);

    setLoading(true);
    try {
      // const data = await tagService.getListTags({
      //   type: typeFilter,
      //   tagName: searchText,
      //   page: pageNum - 1, // backend likely expects 0-based
      //   pageSize,
      // });
      // // If backend returns { list, totalCount } OR { data, meta }, both still work
      // if (Array.isArray(data.items)) {
      //   setTags(data.items);
      //   setTotalCount(data.total); // fallback until backend sends total
      // } else {
      //   setTags([]);
      //   setTotalCount(0);
      // }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch(page);
  }, [page]);

  // ---------- 🔹 CRUD HANDLERS ----------
  const handleAddRow = () => {
    const newRow: TagItem = {
      dmn_tag_id: `NEW_${Date.now()}`,
      dmn_tag_nm: '',
      dmn_tag_des: '',
      isNew: true,
      dmn_tag_synm_seq: 0, // always main
    };
    setNewTags((prev) => [...prev, newRow]);
    setIsSaveEnabled(true);
  };

  const handleDeleteClick = (tag: TagItem) => setConfirmDelete(tag);

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;

    const isSynonym =
      confirmDelete.dmn_tag_synm_seq && confirmDelete.dmn_tag_synm_seq > 0;

    if (confirmDelete.dmn_tag_id.startsWith('NEW_')) {
      // delete new row only in frontend
      setNewTags((prev) =>
        prev.filter((t) => t.dmn_tag_id !== confirmDelete.dmn_tag_id),
      );
    } else if (isSynonym) {
      // delete synonym (only that row)
      setSynonymChanges((prev) => ({
        ...prev,
        delete: [
          ...prev.delete,
          {
            dmn_tag_id: confirmDelete.dmn_tag_id,
            dmn_tag_synm_seq: confirmDelete.dmn_tag_synm_seq,
          },
        ],
      }));
      setTags((prev) =>
        prev.filter(
          (t) =>
            !(
              t.dmn_tag_id === confirmDelete.dmn_tag_id &&
              t.dmn_tag_synm_seq === confirmDelete.dmn_tag_synm_seq
            ),
        ),
      );
    } else {
      // delete main tag (backend handles its synonyms)
      setDeletedIds((prev) => [...prev, confirmDelete.dmn_tag_id]);
      setTags((prev) =>
        prev.filter(
          (t) =>
            !(
              t.dmn_tag_id === confirmDelete.dmn_tag_id &&
              (t.dmn_tag_synm_seq === 0 || t.dmn_tag_synm_seq === undefined)
            ),
        ),
      );
    }

    setIsSaveEnabled(true);
    setConfirmDelete(null);
  };

  // ---------- INLINE EDIT HANDLERS ----------
  const handleDoubleClick = (tag: TagItem, field: string) => {
    if (
      tag.dmn_tag_synm_seq &&
      tag.dmn_tag_synm_seq > 0 &&
      field !== 'dmn_tag_nm'
    )
      return;
    setEditingCell({ id: makeRowKey(tag), field });
  };

  const handleEditChange = (key: string, field: string, value: string) => {
    setTags((prev) =>
      prev.map((t) =>
        makeRowKey(t) === key
          ? t.dmn_tag_synm_seq && t.dmn_tag_synm_seq > 0
            ? { ...t, dmn_tag_nm: value } // synonym name edit
            : { ...t, [field]: value, isEdited: true } // main tag edit
          : t,
      ),
    );

    // If synonym name edited → add to update list
    const [dmnId, seqStr] = key.split('_');
    const seq = Number(seqStr || 0);
    if (seq > 0 && field === 'dmn_tag_nm') {
      setSynonymChanges((prev) => ({
        ...prev,
        update: [
          ...prev.update.filter(
            (u) => !(u.dmn_tag_id === dmnId && u.dmn_tag_synm_seq === seq),
          ),
          { dmn_tag_id: dmnId, dmn_tag_synm_seq: seq, dmn_tag_synm_nm: value },
        ],
      }));
    }

    setIsSaveEnabled(true);
  };

  // ---------- SAVE TO BACKEND ----------
  const handleSaveAll = async () => {
    const createData = newTags
      .filter((t) => t.dmn_tag_nm && t.dmn_tag_des)
      .map((t) => ({
        dmn_tag_nm: t.dmn_tag_nm,
        dmn_tag_des: t.dmn_tag_des,
        par_dmn_tag_id: t.par_dmn_tag_id || '',
      }));

    const updateData = tags
      .filter(
        (t) =>
          t.isEdited &&
          (t.dmn_tag_synm_seq === 0 || t.dmn_tag_synm_seq === undefined),
      )
      .map((t) => ({
        dmn_tag_id: t.dmn_tag_id,
        dmn_tag_nm: t.dmn_tag_nm,
        dmn_tag_des: t.dmn_tag_des,
        par_dmn_tag_id: t.par_dmn_tag_id || '',
      }));

    const payload = {
      tags: { create: createData, update: updateData, delete_ids: deletedIds },
      synonyms: synonymChanges,
    };

    // console.log('Batch payload:', payload);
    await tagService.batchTags(payload);

    // reset after save
    await handleSearch(page);
    setNewTags([]);
    setDeletedIds([]);
    setSynonymChanges({ create: [], update: [], delete: [] });
    setIsSaveEnabled(false);
    setEditingCell(null);
    setExpandedRow(null);
  };

  // ---------- CONNECTING WORD HANDLERS ----------
  const fetchConnectList = async (keyword = '') => {
    setConnectLoading(true);
    try {
      // const data = await tagService.getListTags({
      //   type: 'main',
      //   tagName: keyword,
      //   page: 0,
      //   pageSize: 15,
      // });
      // setConnectList(data.items);
    } finally {
      setConnectLoading(false);
    }
  };

  useEffect(() => {
    if (connectDialogOpen) fetchConnectList(debouncedSearch);
  }, [debouncedSearch, connectDialogOpen]);

  const handleOpenConnectDialog = (tag: TagItem) => {
    setConnectTarget(tag);
    setConnectDialogOpen(true);
    setConnectSearch('');
    fetchConnectList('');
  };

  const handleSelectParent = (parent: TagItem) => {
    if (!connectTarget) return;
    const isRemove = connectTarget.par_dmn_tag_id === parent.dmn_tag_id;

    const updateParent = (t: TagItem) =>
      t.dmn_tag_id === connectTarget.dmn_tag_id
        ? {
            ...t,
            par_dmn_tag_id: isRemove ? '' : parent.dmn_tag_id,
            par_tag_nm: isRemove ? '' : parent.dmn_tag_nm,
            isEdited: true,
          }
        : t;

    if (connectTarget.dmn_tag_id.startsWith('NEW_')) {
      setNewTags((prev) => prev.map(updateParent));
    } else {
      setTags((prev) =>
        prev.map((t) =>
          t.dmn_tag_synm_seq === 0 || t.dmn_tag_synm_seq === undefined
            ? updateParent(t)
            : t,
        ),
      );
    }

    setIsSaveEnabled(true);
    setConnectDialogOpen(false);
  };

  // ---------- RENDER ----------

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {/* ===== HEADER ===== */}
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        p={1.5}
      >
        <form
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <SelectWithLabel
            label={trans('Type')}
            size="small"
            sx={{ minWidth: 150 }}
            value={typeFilter}
            options={typeOpntions}
            onChange={(e) =>
              setTypeFilter((e as SelectChangeEvent<string>).target.value)
            }
          />

          <InputWithLabel
            size="small"
            label={trans('Search')}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch(1);
              }
            }}
            sx={{ width: 500 }}
            placeholder={trans('Enter your search term')}
          />
          <Box sx={{ flex: 1 }} />
          <IconButton
            aria-label="refresh-button"
            title="refresh"
            size="small"
            sx={{
              color: COLORS.grey[600],
              border: '1px solid',
              borderColor: COLORS.blueGrey[100],
              borderRadius: '9999px',
              '&:hover': {
                borderColor: COLORS.blueGrey[200],
              },
            }}
          >
            <RestartAlt />
          </IconButton>
          <Button
            variant="contained"
            size="small"
            onClick={() => handleSearch(1)}
          >
            {trans('Search')}
          </Button>
        </form>
      </Box>

      {/* ===== TABLE ===== */}
      <Box
        border={1}
        borderColor={COLORS.blueGrey[100]}
        borderRadius={2}
        px={'10px'}
        py={'8px'}
        mt={1.5}
        // 부모의 높이를 100% 채우거나 flex item으로서 확장
        flex={1}
        display={'flex'}
        flexDirection={'column'}
        // [수정] 중요: 내부에서 스크롤을 제어하기 위해 전체 컨테이너의 넘침을 숨김
        sx={{
          overflow: 'hidden',
          position: 'relative', // Backdrop 위치 기준점
          height: '100%', // 부모 영역 꽉 채우기 (필요 시)
        }}
      >
        {/* --- Header Section --- */}
        <Stack
          direction={'row'}
          justifyContent={'space-between'}
          alignItems={'center'}
          mb={0.5}
          // [수정] 헤더는 크기가 줄어들지 않도록 고정
          sx={{ flexShrink: 0 }}
        >
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {trans('Word')}
            <Box component="span">({totalCount.toLocaleString('en-US')})</Box>
          </Typography>
          <Button
            variant="text"
            onClick={handleAddRow}
            sx={{
              textTransform: 'none',
              fontWeight: 500,
              fontSize: '13px',
              color: '#5E5ADB',
              '&:hover': {
                borderColor: '#c7c7c7',
                backgroundColor: '#f8f9fa',
              },
            }}
          >
            <Add
              sx={{
                mr: '8px',
              }}
            />
            {trans('Add Word')}
          </Button>
        </Stack>

        {/* --- Loading --- */}
        <Backdrop
          open={loading}
          sx={{
            position: 'absolute',
            color: '#fff',
            zIndex: (theme) => theme.zIndex.drawer + 1,
            // 둥근 테두리에 맞게 로딩바 표시
            borderRadius: 2,
          }}
        >
          <CircularProgress />
        </Backdrop>

        {/* [수정] Fragment (<>...</>) 제거: Flex 레이아웃 적용을 위해 직접 배치 */}

        {/* --- Table Area --- */}
        <TableContainer
          sx={{
            // [수정] 핵심: 남은 공간을 모두 차지하고 내부 스크롤 활성화
            flexGrow: 1,
            overflowY: 'auto',
            minHeight: 0, // Flex item 내부 스크롤 버그 방지
            borderTop: 1,
            borderBottom: 1,
            borderColor: grey[300],
          }}
        >
          <Table
            size="small"
            stickyHeader
            sx={{
              '& th': {
                fontWeight: 600,
                padding: '6px 10px',
              },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>{trans('Main Word')}</TableCell>
                <TableCell>{trans('Description')}</TableCell>
                <TableCell>{trans('Parent Word')}</TableCell>
                <TableCell>{trans('Related Word')}</TableCell>
                <TableCell align="center">{trans('Delete')}</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {/* --- New Rows --- */}
              {newTags.map((t) => (
                <TableRow key={t.dmn_tag_id} sx={{ bgcolor: '#f1f8e9' }}>
                  <TableCell>
                    <span style={{ color: '#999' }}>—</span>
                  </TableCell>
                  <TableCell>NEW</TableCell>
                  <TableCell colSpan={2}>
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <TextField
                        required
                        variant="standard"
                        size="small"
                        label={trans('Main Word')}
                        value={t.dmn_tag_nm}
                        onChange={(e) =>
                          setNewTags((prev) =>
                            prev.map((r) =>
                              r.dmn_tag_id === t.dmn_tag_id
                                ? { ...r, dmn_tag_nm: e.target.value }
                                : r,
                            ),
                          )
                        }
                      />
                      <TextField
                        required
                        variant="standard"
                        size="small"
                        label={trans('Description')}
                        value={t.dmn_tag_des}
                        onChange={(e) =>
                          setNewTags((prev) =>
                            prev.map((r) =>
                              r.dmn_tag_id === t.dmn_tag_id
                                ? { ...r, dmn_tag_des: e.target.value }
                                : r,
                            ),
                          )
                        }
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <span style={{ color: '#999' }}>—</span>
                  </TableCell>
                  <TableCell>
                    <span style={{ color: '#999' }}>—</span>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton onClick={() => handleDeleteClick(t)}>
                      <DeleteOutlineRoundedIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

              {/* --- Existing Rows --- */}
              {tags.map((t) => {
                const rowKey = makeRowKey(t);
                const isEditing = editingCell?.id === rowKey;

                return (
                  <React.Fragment key={rowKey}>
                    <TableRow hover>
                      {/* Main info */}
                      <TableCell
                        sx={{
                          padding: '2px 4px !important',
                        }}
                      >
                        {t.dmn_tag_synm_seq === 0 ? (
                          <IconButton
                            size="small"
                            onClick={() =>
                              setExpandedRow((prev) =>
                                prev === rowKey ? null : rowKey,
                              )
                            }
                            sx={{
                              padding: '6px',
                              width: 26,
                              height: 26,
                            }}
                          >
                            {expandedRow === rowKey ? (
                              <KeyboardArrowUpIcon
                                sx={{
                                  width: 20,
                                  height: 20,
                                }}
                              />
                            ) : (
                              <KeyboardArrowDownIcon
                                sx={{
                                  width: 20,
                                  height: 20,
                                }}
                              />
                            )}
                          </IconButton>
                        ) : (
                          <span style={{ color: '#aaa' }}>—</span>
                        )}
                        <Chip
                          size="small"
                          label={t.dmn_tag_id}
                          sx={{
                            fontSize: '12px',
                          }}
                        />
                      </TableCell>

                      {/* Word Name */}
                      <TableCell
                        onDoubleClick={() => handleDoubleClick(t, 'dmn_tag_nm')}
                      >
                        {isEditing && editingCell?.field === 'dmn_tag_nm' ? (
                          <TextField
                            variant="standard"
                            size="small"
                            // eslint-disable-next-line jsx-a11y/no-autofocus
                            autoFocus
                            value={t.dmn_tag_nm}
                            onChange={(e) =>
                              handleEditChange(
                                rowKey,
                                'dmn_tag_nm',
                                e.target.value,
                              )
                            }
                            onBlur={() => setEditingCell(null)}
                          />
                        ) : (
                          t.dmn_tag_nm
                        )}
                      </TableCell>

                      {/* Description */}
                      <TableCell
                        onDoubleClick={() =>
                          handleDoubleClick(t, 'dmn_tag_des')
                        }
                      >
                        {t.dmn_tag_synm_seq && t.dmn_tag_synm_seq > 0 ? (
                          <span style={{ color: '#999' }}>—</span>
                        ) : isEditing &&
                          editingCell?.field === 'dmn_tag_des' ? (
                          <TextField
                            variant="standard"
                            size="small"
                            // eslint-disable-next-line jsx-a11y/no-autofocus
                            autoFocus
                            value={t.dmn_tag_des || ''}
                            onChange={(e) =>
                              handleEditChange(
                                rowKey,
                                'dmn_tag_des',
                                e.target.value,
                              )
                            }
                            onBlur={() => setEditingCell(null)}
                          />
                        ) : (
                          t.dmn_tag_des
                        )}
                      </TableCell>

                      {/* Parent */}
                      <TableCell>
                        {t.dmn_tag_synm_seq === 0 || !t.dmn_tag_synm_seq ? (
                          t.par_dmn_tag_id ? (
                            <>
                              <Chip
                                size="small"
                                label={t.par_dmn_tag_id}
                                onClick={() => handleOpenConnectDialog(t)}
                                sx={{
                                  fontSize: 12,
                                  mr: '6px',
                                }}
                              />
                              {t.par_tag_nm}
                            </>
                          ) : (
                            <Button
                              size="small"
                              variant="text"
                              sx={{
                                color: 'rgba(7, 23, 53, 0.56)',
                                fontSize: '13px',
                              }}
                              onClick={() => handleOpenConnectDialog(t)}
                            >
                              <Add
                                sx={{
                                  width: 18,
                                  height: 18,
                                  mr: '8px',
                                }}
                              />
                              {trans('Connecting')}
                            </Button>
                          )
                        ) : (
                          <span style={{ color: '#999' }}>—</span>
                        )}
                      </TableCell>

                      {/* Related */}
                      <TableCell sx={{ fontWeight: 600 }}>
                        {t.related_word ?? 0}개
                      </TableCell>

                      {/* Delete */}
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          sx={{
                            width: 26,
                            height: 26,
                            padding: '6px',
                          }}
                          onClick={() => handleDeleteClick(t)}
                        >
                          <DeleteOutlineRoundedIcon
                            sx={{
                              width: 20,
                              height: 20,
                            }}
                          />
                        </IconButton>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Related Words */}
                    {expandedRow === rowKey && (
                      <TableRow key={`${rowKey}_expanded`}>
                        <TableCell
                          colSpan={7}
                          sx={{ p: '0px !important', bgcolor: '#fff' }}
                        >
                          <RelatedWordPanel
                            tagId={t.dmn_tag_id}
                            onChange={(tagId, changes) => {
                              setSynonymChanges((prev) => ({
                                create: [
                                  ...prev.create.filter(
                                    (c) => c.dmn_tag_id !== tagId,
                                  ),
                                  ...changes.create,
                                ],
                                update: [
                                  ...prev.update.filter(
                                    (u) => u.dmn_tag_id !== tagId,
                                  ),
                                  ...changes.update,
                                ],
                                delete: [
                                  ...prev.delete.filter(
                                    (d) => d.dmn_tag_id !== tagId,
                                  ),
                                  ...changes.delete,
                                ],
                              }));
                              setIsSaveEnabled(true);
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* --- Pagination --- */}
        {/* [수정] Footer 영역이 공간 부족 시에도 찌그러지지 않도록 flexShrink 설정 */}
        <Box
          display="flex"
          justifyContent="center"
          py={1}
          sx={{ flexShrink: 0 }}
        >
          <Pagination
            count={Math.ceil(totalCount / pageSize)}
            page={page}
            onChange={(_, val) => setPage(val)}
          />
        </Box>
      </Box>
      {/* ===== FOOTER ===== */}
      <Portal container={() => document.getElementById('knowledge-footer')}>
        <Box
          display={'flex'}
          justifyContent={'flex-end'}
          gap={1}
          bgcolor="white"
          px={2}
          py={1}
          borderTop={1}
          borderColor={COLORS.blueGrey[100]}
        >
          <Button
            size="small"
            variant="contained"
            disabled={!isSaveEnabled}
            onClick={handleSaveAll}
          >
            {trans('Save')}
          </Button>
        </Box>
      </Portal>

      {/* ===== DIALOG: Delete Confirm ===== */}
      <Dialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>{trans('Confirm Delete')}</DialogTitle>
        <DialogContent
          sx={{
            padding: 3,
          }}
        >
          <DialogContentText>
            {confirmDelete?.dmn_tag_synm_seq
              ? 'Deleting this synonym will remove it from the related list.'
              : 'Deleting this word will also delete its related synonyms.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions
          sx={{
            borderTop: 1,
            borderColor: blueGrey[100],
            paddingX: 3,
            paddingY: 2,
          }}
        >
          <Button
            variant="outlined"
            sx={{
              borderColor: 'black',
              color: 'black',
            }}
            onClick={() => setConfirmDelete(null)}
          >
            {trans('Cancel')}
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={handleConfirmDelete}
          >
            {trans('Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== DIALOG: Connecting Parent ===== */}
      <Dialog
        open={connectDialogOpen}
        onClose={() => setConnectDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{trans('Connecting Word')}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            size="small"
            placeholder={trans('Search Main Word...')}
            value={connectSearch}
            onChange={(e) => {
              setConnectSearch(e.target.value);
            }}
            sx={{ mb: 1 }}
          />
          {connectLoading ? (
            <Box display="flex" justifyContent="center">
              <CircularProgress />
            </Box>
          ) : (
            <Box
              sx={{
                maxHeight: 250,
                overflowY: 'auto',
                border: '1px solid #eee',
                borderRadius: 1,
              }}
            >
              <Table size="small">
                <TableBody>
                  {connectList.map((item) => (
                    <TableRow
                      key={item.dmn_tag_id}
                      hover
                      onClick={() => handleSelectParent(item)}
                      sx={{
                        cursor: 'pointer',
                        bgcolor:
                          connectTarget?.par_dmn_tag_id === item.dmn_tag_id
                            ? COLORS.blueGrey[100]
                            : 'inherit',
                      }}
                    >
                      <TableCell>{item.dmn_tag_id}</TableCell>
                      <TableCell>{item.dmn_tag_nm}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setConnectDialogOpen(false)}>
            {trans('Close')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
