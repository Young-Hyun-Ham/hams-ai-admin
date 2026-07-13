'use client';

import {
  Box,
  Chip,
  Typography,
  Button,
  Paper,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { useEffect, useState } from 'react';
import {
  blue,
  blueGrey,
  cyan,
  deepPurple,
  orange,
  red,
} from '@mui/material/colors';
import { Cancel, Close } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import { tagService } from '@/lib/api/services/tagService';

interface RelatedWord {
  dmn_tag_synm_seq?: number;
  dmn_tag_synm_nm: string;
  synm_tp_cd: string;
  __local_id?: string; // local tracking id for new synonyms
}

interface Props {
  tagId: string;
  onChange?: (
    tagId: string,
    changes: { create: any[]; update: any[]; delete: any[] },
  ) => void;
}

const CATEGORY_MAP = {
  SYN: { label: 'Synonym', color: '#1976d2' },
  PSY: { label: 'Near Synonym', color: '#4caf50' },
  ABB: { label: 'Abbreviation', color: '#9c27b0' },
  VAR: { label: 'Variant', color: '#fbc02d' },
  ANT: { label: 'Antonym', color: '#f44336' },
};

export default function RelatedWordPanel({ tagId, onChange }: Props) {
  const { t } = useTranslation();
  const [data, setData] = useState<Record<string, RelatedWord[]>>({});
  const [addingType, setAddingType] = useState<string | null>(null);
  const [newWord, setNewWord] = useState('');
  const [editingKey, setEditingKey] = useState<{
    type: string;
    index: number;
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{
    type: string;
    index: number;
  } | null>(null);

  const [pendingChanges, setPendingChanges] = useState({
    create: [] as any[],
    update: [] as any[],
    delete: [] as any[],
  });

  /** Fetch current synonyms */
  useEffect(() => {
    const fetchData = async () => {
      if (!tagId) return;
      const res = await tagService.getSynonymsByTagId(tagId);
      const grouped: Record<string, RelatedWord[]> = {};
      res.forEach((item: RelatedWord) => {
        const type = item.synm_tp_cd;
        if (!grouped[type]) grouped[type] = [];
        grouped[type].push(item);
      });
      setData(grouped);
    };
    fetchData();
  }, [tagId]);

  /** Utility: emit change to parent */
  const emitChange = (nextChanges: typeof pendingChanges) => {
    setPendingChanges(nextChanges);
    if (onChange) onChange(tagId, nextChanges);
  };

  /** Add new word */
  const handleAddWord = (type: string, word: string) => {
    if (!word.trim()) {
      setAddingType(null);
      return;
    }

    const newItem: RelatedWord = {
      dmn_tag_synm_nm: word.trim(),
      synm_tp_cd: type,
      __local_id: `${tagId}_${type}_${Date.now()}`,
    };

    const updated = {
      ...data,
      [type]: [...(data[type] || []), newItem],
    };
    setData(updated);

    const nextChanges = {
      ...pendingChanges,
      create: [
        ...pendingChanges.create.filter(
          (c) => c.__local_id !== newItem.__local_id,
        ),
        { dmn_tag_id: tagId, ...newItem },
      ],
    };
    emitChange(nextChanges);

    setNewWord('');
    setAddingType(null);
  };

  /** Update existing word (after edit) */
  const handleEditWord = (type: string, index: number, value: string) => {
    const updatedGroup = [...(data[type] || [])];
    const word = updatedGroup[index];
    if (!word) return;

    updatedGroup[index] = { ...word, dmn_tag_synm_nm: value };
    const updatedAll = { ...data, [type]: updatedGroup };
    setData(updatedAll);

    // --- NEW word (no seq) → update in CREATE list only
    if (!word.dmn_tag_synm_seq) {
      const nextChanges = {
        ...pendingChanges,
        create: [
          ...pendingChanges.create.filter(
            (c) => c.__local_id !== word.__local_id,
          ),
          {
            dmn_tag_id: tagId,
            dmn_tag_synm_nm: value,
            synm_tp_cd: type,
            __local_id: word.__local_id,
          },
        ],
      };
      emitChange(nextChanges);
      return;
    }

    // --- EXISTING word (has seq) → update list
    const nextChanges = {
      ...pendingChanges,
      update: [
        ...pendingChanges.update.filter(
          (u) =>
            !(
              u.dmn_tag_id === tagId &&
              u.dmn_tag_synm_seq === word.dmn_tag_synm_seq
            ),
        ),
        {
          dmn_tag_id: tagId,
          dmn_tag_synm_seq: word.dmn_tag_synm_seq,
          dmn_tag_synm_nm: value,
          synm_tp_cd: type,
        },
      ],
    };
    emitChange(nextChanges);
  };

  function ChipFromCFGType({ type }: { type: string }) {
    let backgroundColor = '';
    let textColor = '';
    let chipLabel = '';

    switch (type) {
      case 'SYN':
        backgroundColor = cyan[100];
        textColor = cyan[900];
        chipLabel = 'Synonym';
        break;
      case 'PSY':
        backgroundColor = blue[100];
        textColor = blue[900];
        chipLabel = 'Near Synonym';
        break;
      case 'ABB':
        backgroundColor = deepPurple[100];
        textColor = deepPurple[900];
        chipLabel = 'Abbreviation';
        break;
      case 'VAR':
        backgroundColor = orange[100];
        textColor = orange[900];
        chipLabel = 'Variant';
        break;
      case 'ANT':
        backgroundColor = red[100];
        textColor = red[900];
        chipLabel = 'Antonym';
        break;
      default:
        break;
    }

    return (
      <Chip
        label={chipLabel}
        sx={{
          backgroundColor,
          color: textColor,
          height: '18px',
          borderRadius: '8px',
          fontSize: '10px',
          padding: '4px 7px',
          '& .MuiChip-label': {
            padding: 0,
          },
          width: 'fit-content',
        }}
      />
    );
  }

  /** Delete word (popup confirm) */
  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    const { type, index } = confirmDelete;
    const word = data[type]?.[index];
    if (!word) return;

    const updated = { ...data };
    updated[type] = updated[type].filter((_, i) => i !== index);
    setData(updated);

    let nextChanges = { ...pendingChanges };

    if (!word.dmn_tag_synm_seq) {
      // If it's a newly added synonym → remove from CREATE list
      nextChanges = {
        ...pendingChanges,
        create: pendingChanges.create.filter(
          (c) => c.__local_id !== word.__local_id,
        ),
      };
    } else {
      // If it's an existing synonym → mark for delete
      nextChanges = {
        ...pendingChanges,
        delete: [
          ...pendingChanges.delete.filter(
            (d) =>
              !(
                d.dmn_tag_id === tagId &&
                d.dmn_tag_synm_seq === word.dmn_tag_synm_seq
              ),
          ),
          {
            dmn_tag_id: tagId,
            dmn_tag_synm_seq: word.dmn_tag_synm_seq,
          },
        ],
      };
    }

    emitChange(nextChanges);
    setConfirmDelete(null);
  };

  const NewWordInputBox = ({ type }: { type: string }) => {
    const [word, setWord] = useState('');

    return (
      <Box display={'flex'} gap={1}>
        <TextField
          fullWidth
          size="small"
          variant="outlined"
          placeholder={t('Please enter your related Word')}
          value={word}
          onChange={(e) => setWord(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAddWord(type, word)}
          sx={{
            '& .MuiOutlinedInput-root': {
              paddingRight: '8px',
            },
          }}
          InputProps={{
            endAdornment: word.length !== 0 && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => {
                    setWord('');
                  }}
                >
                  <Cancel />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Button variant="outlined" onClick={() => handleAddWord(type, word)}>
          ADD
        </Button>
      </Box>
    );
  };

  return (
    <Paper
      sx={{
        p: '12px',
        backgroundColor: '#fafafa',
        boxShadow: 'none',
      }}
    >
      <Typography
        sx={{
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '16px',
          px: 0.5,
        }}
      >
        {t('Related Words')}
      </Typography>
      <Box display={'flex'} gap={1} mt={1}>
        {Object.entries(CATEGORY_MAP).map(([type, cfg]) => (
          <Box
            border={1}
            borderColor={blueGrey[100]}
            key={type}
            sx={{
              flex: '1 1 18%',
              minWidth: 140,
              p: 1.5,
              borderRadius: 2,
              backgroundColor: 'white',
              gap: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
            }}
          >
            <ChipFromCFGType type={type} />
            <NewWordInputBox type={type} />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {(data[type] || []).map((w, index) => (
                <>
                  <Box
                    display={'flex'}
                    gap={0.5}
                    border={1}
                    borderColor={'rgba(0, 0, 0, 0.42)'}
                    borderRadius={1}
                    alignItems={'center'}
                    padding={'6px 8px'}
                    fontSize={12}
                    lineHeight={'12px'}
                  >
                    {w.dmn_tag_synm_nm}
                    <IconButton
                      sx={{
                        width: 16,
                        height: 16,
                        padding0: 0,
                      }}
                      onClick={() => setConfirmDelete({ type, index })}
                    >
                      <Close
                        sx={{
                          width: 16,
                          height: 16,
                        }}
                      />
                    </IconButton>
                  </Box>
                  {/* <Chip
                    key={`${type}-${index}`}
                    label={
                      editingKey?.type === type &&
                      editingKey.index === index ? (
                        <TextField
                          size="small"
                          variant="standard"
                          value={w.dmn_tag_synm_nm}
                          // eslint-disable-next-line jsx-a11y/no-autofocus
                          autoFocus
                          onChange={(e) =>
                            handleEditWord(type, index, e.target.value)
                          }
                          onBlur={() => setEditingKey(null)}
                          sx={{ width: 100 }}
                        />
                      ) : (
                        w.dmn_tag_synm_nm
                      )
                    }
                    onDoubleClick={() => setEditingKey({ type, index })}
                    onDelete={() => setConfirmDelete({ type, index })}
                    sx={{
                      backgroundColor: `${cfg.color}22`,
                      color: cfg.color,
                      fontWeight: 500,
                    }}
                  /> */}
                </>
              ))}

              {/* Add new */}
              {/* {addingType === type ? (
                <TextField
                  size="small"
                  variant="outlined"
                  placeholder="New word"
                  value={newWord}
                  // eslint-disable-next-line jsx-a11y/no-autofocus
                  autoFocus
                  onChange={(e) => setNewWord(e.target.value)}
                  onBlur={() => handleAddWord(type)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddWord(type)}
                  sx={{ width: 100 }}
                />
              ) : (
                <Button
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: '#ccc',
                    color: '#666',
                    fontSize: '0.75rem',
                    height: 24,
                  }}
                  onClick={() => setAddingType(type)}
                >
                  + Add
                </Button>
              )} */}
            </Box>
          </Box>
        ))}
      </Box>

      {/* Confirm delete popup */}
      <Dialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: '16px',
          },
        }}
      >
        <DialogTitle>{t('Confirm Delete')}</DialogTitle>
        <DialogContent
          sx={{
            padding: 3,
          }}
        >
          <DialogContentText>
            Are you sure you want to delete this word?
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
            {t('Cancel')}
          </Button>
          <Button
            color="primary"
            variant="contained"
            onClick={handleConfirmDelete}
          >
            {t('Delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
