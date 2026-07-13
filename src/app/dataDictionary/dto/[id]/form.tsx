// src/pages/DtoForm.tsx
import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Checkbox,
  FormControlLabel,
  IconButton,
  Box,
} from '@mui/material';
import { AddCircleOutline, RemoveCircleOutline } from '@mui/icons-material';
import { useRouter } from 'next/navigation';

import { getDtos } from '../services/dtoService';
import { Dto as DtoType, Field, CreateDtoPayload } from '../types/dto';

const dataTypes = ['String', 'Integer', 'Boolean', 'Object', 'Array'];

interface DtoFormProps {
  initialData?: DtoType;
  onSubmit: (data: CreateDtoPayload) => void;
}

export const DtoForm: React.FC<DtoFormProps> = ({ initialData, onSubmit }) => {
  const [dtoName, setDtoName] = useState(initialData?.dto_name || '');
  const [description, setDescription] = useState(
    initialData?.description || '',
  );
  const [fields, setFields] = useState<Field[]>(
    initialData?.fields || [
      {
        field_name: '',
        data_type: 'String',
        default_is_mandatory: false,
        is_list: false,
      },
    ],
  );
  const [dtos, setDtos] = useState<{ id: string; dto_name: string }[]>([]);
  const router = useRouter();
  // FIXME: Hardcoded tenant and stage IDs. These should be retrieved from a centralized state management or context.
  const tenId = '1000';
  const stgId = 'DEV';
  useEffect(() => {
    // Fetch existing DTOs for the reference dropdown
    const fetchDtosForSelect = async () => {
      try {
        // Assuming getDtos can fetch all DTOs without pagination for the select box
        const response = await getDtos({
          skip: 0,
          limit: 1000,
          tenId: tenId,
          stgId: stgId,
        }); // Adjust as needed
        setDtos(
          response.dtos.map((d) => ({
            id: d.dto_id.toString(),
            dto_name: d.dto_name,
          })),
        );
      } catch (error) {
        console.error('Failed to fetch DTOs:', error);
        setDtos([]); // Set empty array on error
      }
    };
    fetchDtosForSelect();
  }, [tenId, stgId]);

  const handleFieldChange = (
    index: number,
    event: React.ChangeEvent<
      HTMLInputElement | { name?: string; value: unknown }
    >,
  ) => {
    const { name, value, type } = event.target as HTMLInputElement;
    const newFields = [...fields];
    const fieldName = name as keyof Field;

    if (type === 'checkbox') {
      newFields[index] = {
        ...newFields[index],
        [fieldName]: (event.target as HTMLInputElement).checked,
      };
    } else {
      newFields[index] = { ...newFields[index], [fieldName]: value };
    }
    setFields(newFields);
  };

  const handleSelectChange = (index: number, event: any) => {
    const { name, value } = event.target;
    const newFields = [...fields];
    newFields[index] = {
      ...newFields[index],
      [name as string]: value as string,
    };
    setFields(newFields);
  };

  const addField = () => {
    setFields([
      ...fields,
      {
        field_name: '',
        data_type: 'String',
        default_is_mandatory: false,
        is_list: false,
      },
    ]);
  };

  const removeField = (index: number) => {
    const newFields = fields.filter((_, i) => i !== index);
    setFields(newFields);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const dataToSubmit: CreateDtoPayload = {
      dto_name: dtoName,
      description,
      use_yn: 'Y', // 기본값으로 'Y' 설정
      fields,
    };
    onSubmit(dataToSubmit);
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextField
        label="DTO 이름"
        value={dtoName}
        onChange={(e) => setDtoName(e.target.value)}
        fullWidth
        margin="normal"
        required
      />
      <TextField
        label="설명"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        fullWidth
        margin="normal"
        multiline
      />{' '}
      <InputLabel sx={{ mt: 2 }}>필드 목록</InputLabel>
      <Box
        sx={{
          maxHeight: '400px',
          overflow: 'auto',
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          p: 1,
        }}
      >
        {fields.map((field, index) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mb: 1,
              p: 2,
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          >
            <TextField
              name="field_name"
              label="필드명"
              value={field.field_name}
              onChange={(e) => handleFieldChange(index, e)}
              required
            />
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel>데이터 타입</InputLabel>
              <Select
                name="data_type"
                value={field.data_type}
                onChange={(e) => handleSelectChange(index, e)}
                label="데이터 타입"
              >
                {dataTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>{' '}
            <FormControlLabel
              control={
                <Checkbox
                  name="default_is_mandatory"
                  checked={field.default_is_mandatory}
                  onChange={(e) => handleFieldChange(index, e)}
                />
              }
              label="필수"
            />
            <FormControlLabel
              control={
                <Checkbox
                  name="is_list"
                  checked={field.is_list}
                  onChange={(e) => handleFieldChange(index, e)}
                />
              }
              label="리스트"
            />
            {(field.data_type === 'Object' || field.data_type === 'Array') && (
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>참조 DTO</InputLabel>
                <Select
                  name="referenced_dto_id"
                  value={field.referenced_dto_id || ''}
                  onChange={(e) => handleSelectChange(index, e)}
                  label="참조 DTO"
                >
                  <MenuItem value="">
                    <em>없음</em>
                  </MenuItem>
                  {dtos.map((dto) => (
                    <MenuItem key={dto.id} value={dto.id}>
                      {dto.dto_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}{' '}
            <IconButton onClick={() => removeField(index)} color="error">
              <RemoveCircleOutline />
            </IconButton>
          </Box>
        ))}
      </Box>
      <Button
        startIcon={<AddCircleOutline />}
        onClick={addField}
        sx={{ mt: 1 }}
      >
        필드 추가
      </Button>
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button type="submit" variant="contained" color="primary">
          저장
        </Button>
        <Button variant="outlined" onClick={() => router.back()}>
          취소
        </Button>
      </Box>
    </form>
  );
};
