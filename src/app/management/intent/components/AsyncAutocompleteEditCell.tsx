import * as React from 'react';
import { Autocomplete, CircularProgress, TextField } from '@mui/material';
import { GridRenderEditCellParams, useGridApiContext } from '@mui/x-data-grid';

import { intentService } from '@/lib/api/services/intentService';

export function AsyncAutocompleteEditCell(props: GridRenderEditCellParams) {
  const { id, value, row } = props;
  const apiRef = useGridApiContext();

  const [selected, setSelected] = React.useState<{ id: string; label: string }>(
    row?.wordId
      ? { label: row.wordData, id: row.wordId }
      : { id: '', label: value ?? '' },
  );
  const [input, setInput] = React.useState<string>(
    String(value ?? row?.wordData ?? ''),
  );
  const [options, setOptions] = React.useState<{ id: string; label: string }[]>(
    [],
  );
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!input) {
      setOptions([]);
      return;
    }

    setLoading(true);
    const handle = window.setTimeout(async () => {
      try {
        const res = await intentService.getWordDataByName(input);
        setOptions(
          res.map((item) => ({
            id: item.dmn_tag_id,
            label: item.dmn_tag_nm,
          })),
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(handle);
    };
  }, [input]);

  return (
    <Autocomplete
      freeSolo
      fullWidth
      disableClearable
      options={options}
      value={selected}
      inputValue={input}
      loading={loading}
      isOptionEqualToValue={(o, v) => o.id === v.id}
      getOptionLabel={(o) => (typeof o === 'string' ? o : (o?.label ?? ''))}
      onInputChange={(_, newValue) => {
        setInput(newValue);
        if (selected) setSelected({ id: '', label: newValue });
      }}
      onChange={async (_, newVal) => {
        if (newVal && typeof newVal !== 'string') {
          setSelected(newVal);
          setInput(newVal.label);
          await apiRef.current.setEditCellValue({
            id,
            field: 'wordId',
            value: newVal.id,
          });
          await apiRef.current.setEditCellValue({
            id,
            field: 'wordData',
            value: newVal.label,
          });
        } else {
          const label = typeof newVal === 'string' ? newVal : input;
          setSelected({ id: '', label: label });
          await apiRef.current.setEditCellValue({
            id,
            field: 'wordData',
            value: label,
          });
          await apiRef.current.setEditCellValue({
            id,
            field: 'wordId',
            value: '',
          });
        }
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="standard"
          placeholder="Type to search…"
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress size={16} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
}
