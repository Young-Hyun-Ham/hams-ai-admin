'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  TextField,
  Button,
  Stack,
  Typography,
  IconButton,
  Checkbox,
  Popover,
} from '@mui/material';
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
  Close as CloseIcon,
  EditOutlined as EditIcon,
  Close,
  Check,
  ArrowDropDown as ArrowDropDownIcon,
} from '@mui/icons-material';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import { themeQuartz } from 'ag-grid-community';

import { DetailCodeRes } from '@/lib/types/commonCode';
import {
  NxApiDtoField,
  NxApiDtoFieldReq,
  NxApiDtoResponse,
  NxDtoItem,
  SaveNxApiDtoReq,
} from '@/lib/types/apiDto';
import {
  fetchDto,
  getDetailCodeList,
  manageNxApiDtoFld,
  createNxDto,
} from '@/lib/api/services/apiDtoService';
import SegmentedTabs from '@/components/common/SegmentedTabs';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';

interface EditDtoPopupProps {
  open: boolean;
  onClose: () => void;
  dtoId: string;
}

export default function EditDtoPopup({
  open,
  onClose,
  dtoId,
}: EditDtoPopupProps) {
  // Initialize Hook
  const { showAlert, showConfirm, showSnackbar } = useAlert();
  const { t } = useTranslation();
  const apiDefnIdRef = useRef<string>('');
  const [activeTab, setActiveTab] = useState('desc');
  const [loading, setLoading] = useState<boolean>(false);
  const [dtoInfo, setDtoInfo] = useState<NxApiDtoResponse | null>(null);
  const [rowData, setRowData] = useState<NxApiDtoField[]>([]);
  const [fieldRowData, setFieldRowData] = useState<NxApiDtoField[]>([]);
  const [typeOptions, setTypeOptions] = useState<DetailCodeRes[]>([]);
  const [dtoList, setDtoList] = useState<NxDtoItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newValue, setNewValue] = useState('');
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const originalDescRef = React.useRef<string>('');
  const descRef = React.useRef<HTMLTextAreaElement>(null);
  const [inputRow, setInputRow] = useState({
    fld_nm: '',
    fld_type: '',
    fld_dto_ref_id: '',
    fld_desc: '',
    is_list: false,
  });

  const handleToggleIsList = (e: React.MouseEvent) => {
    e.stopPropagation();
    setInputRow((prev) => ({ ...prev, is_list: !prev.is_list }));
  };

  const handleOpenPopover = (event: React.MouseEvent<HTMLDivElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
    setIsAdding(false);
  };

  const openDtoName = Boolean(anchorEl);

  useEffect(() => {
    if (open) {
      const loadData = async () => {
        try {
          setLoading(true);
          setActiveTab('desc');
          const codes = await getDetailCodeList('ICD00036');
          setTypeOptions(codes || []);
          if (dtoId) {
            const data = await fetchDto({ dtoId });
            if (data) {
              apiDefnIdRef.current = data.api_defn_id || '';
              setDtoInfo(data);
              setRowData(data?.fields || []);
              originalDescRef.current = data?.api_dto_des || '';
              const mappedDtos: NxDtoItem[] = (data?.fields || [])
                .filter((item) => ['OBJ', 'ARR'].includes(item.fld_type))
                .map((item) => ({
                  api_defn_id: data.api_defn_id,
                  dto_id: item.fld_dto_ref_id || '',
                  dto_nm: item.fld_nm,
                  is_list: item.fld_type === 'ARR',
                }));

              setDtoList(mappedDtos);
            } else {
              setRowData([]);
            }
          }
        } catch (error) {
          setRowData([]);
        } finally {
          setLoading(false);
        }
      };

      loadData();
    } else {
      setDtoInfo(null);
      setRowData([]);
      setFieldRowData([]);
      setDtoList([]);
      setNewValue('');
      setInputRow({
        fld_nm: '',
        fld_type: '',
        fld_dto_ref_id: '',
        fld_desc: '',
        is_list: false,
      });
    }
  }, [open, dtoId]);

  const handleDtoChange = async (event: any, newValue: NxDtoItem | null) => {
    setInputRow((prev) => ({
      ...prev,
      fld_dto_ref_id: newValue?.dto_id || '',
      is_list: newValue?.is_list || false,
    }));

    if (newValue?.dto_id) {
      try {
        setLoading(true);
        const result = await fetchDto({ dtoId: newValue.dto_id });

        if (result && result.fields) {
          setFieldRowData(result.fields);
        } else {
          setFieldRowData([]);
        }
      } catch (error) {
        console.error('Error fetching detail dto:', error);
        setFieldRowData([]);
      } finally {
        setLoading(false);
      }
    } else {
      setFieldRowData([]);
    }
  };

  const handleAddRow = async () => {
    if (!inputRow.fld_dto_ref_id) {
      await showAlert('warning', 'Alert', 'Please select a DTO.');
      return;
    }

    const defaultType =
      typeOptions.length > 0 ? typeOptions[0].intg_cd_val_cntn : '';

    const newField: NxApiDtoField = {
      fld_id: `NEW_${Date.now()}`,
      fld_nm: '',
      fld_type: defaultType,
      fld_desc: '',
      fld_mand: 'N',
      isFlag: 'C',
      fld_dto_ref_id: '',
    };
    setFieldRowData((prev) => [...prev, newField]);
  };

  const handleSaveNewDto = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const trimmedValue = newValue.trim();
    if (!trimmedValue) return;
    const isDuplicate = dtoList.some(
      (dto) => dto.dto_nm.toLowerCase() === trimmedValue.toLowerCase(),
    );

    if (isDuplicate) {
      await showAlert(
        'warning',
        'Duplicate Name',
        `DTO with name "${trimmedValue}" already exists. Please enter a different name.`,
      );
      return;
    }
    if (!apiDefnIdRef.current) {
      await showAlert(
        'error',
        'System Error',
        'API Definition ID not found. Please try again later.',
      );
      return;
    }

    try {
      setLoading(true);
      const nxDtoReq = {
        api_defn_id: apiDefnIdRef.current,
        api_dto_id: inputRow.fld_dto_ref_id,
        api_dto_nm: trimmedValue,
        api_dto_des: inputRow.fld_desc,
      };

      const savedDto = await createNxDto(nxDtoReq);
      const newDtoItem: NxDtoItem = {
        dto_id: savedDto.api_dto_id,
        dto_nm: savedDto.api_dto_nm,
        is_list: inputRow.is_list,
        api_defn_id: apiDefnIdRef.current,
      };

      setDtoList((prev) => [newDtoItem, ...prev]);
      setInputRow((prev) => ({
        ...prev,
        fld_dto_ref_id: newDtoItem.dto_id,
        fld_nm: newDtoItem.dto_nm,
      }));

      const newGridField: NxApiDtoField = {
        fld_id: `FIELD_${Date.now()}`,
        fld_nm: trimmedValue,
        fld_type: inputRow.is_list ? 'ARR' : 'OBJ',
        fld_desc: '',
        fld_mand: 'N',
        fld_dto_ref_id: newDtoItem.dto_id,
        isFlag: 'C',
      };

      setRowData((prev) => [...prev, newGridField]);

      // Reset UI
      setIsAdding(false);
      setNewValue('');
      setFieldRowData([]);
    } catch (error) {
      console.error('Create DTO Error:', error);
      await showAlert(
        'error',
        'Error',
        'Error creating new DTO. Please check again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(false);
    setNewValue('');
  };

  const handleDeleteDto = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const confirmed = await showConfirm(
      'Alert',
      'Are you sure you want to delete?',
    );

    if (!confirmed) return;

    setDtoList((prev) => prev.filter((item) => item.dto_id !== id));
    setRowData((prev) => {
      return prev
        .map((field) => {
          if (field.fld_dto_ref_id === id) {
            if (
              field.isFlag === 'C' ||
              field.fld_id.startsWith('FIELD_') ||
              field.fld_id.startsWith('NEW_')
            ) {
              return null;
            }
            return { ...field, isFlag: 'D' };
          }
          return field;
        })
        .filter(Boolean) as NxApiDtoField[];
    });
    if (inputRow.fld_dto_ref_id === id) {
      setInputRow({
        fld_nm: '',
        fld_type: '',
        fld_dto_ref_id: '',
        fld_desc: '',
        is_list: false,
      });
      setFieldRowData([]);
    }
  };

  const handleDeleteRowGrid1 = async (row: NxApiDtoField) => {
    const confirmed = await showConfirm(
      'Alert',
      'Are you sure you want to delete?',
    );

    if (!confirmed) return;

    const id = row.fld_id;
    const refDtoId = row.fld_dto_ref_id;
    setRowData(
      (prev) =>
        prev
          .map((field) => {
            if (field.fld_id === id) {
              return id.startsWith('NEW_') || id.startsWith('FIELD_')
                ? null
                : { ...field, isFlag: 'D' };
            }
            return field;
          })
          .filter(Boolean) as NxApiDtoField[],
    );
    if (refDtoId) {
      setDtoList((prev) => prev.filter((dto) => dto.dto_id !== refDtoId));
      if (inputRow.fld_dto_ref_id === refDtoId) {
        setInputRow((prev) => ({
          ...prev,
          fld_dto_ref_id: '',
          fld_nm: '',
          is_list: false,
        }));
        setFieldRowData([]);
      }
    }
  };

  const handleDeleteRowGrid2 = async (row: NxApiDtoField) => {
    const confirmed = await showConfirm(
      'Alert',
      'Are you sure you want to delete?',
    );

    if (!confirmed) return;

    const id = row.fld_id;
    setFieldRowData(
      (prev) =>
        prev
          .map((field) => {
            if (field.fld_id === id) {
              return id.startsWith('NEW_') || id.startsWith('FIELD_')
                ? null
                : { ...field, isFlag: 'D' };
            }
            return field;
          })
          .filter(Boolean) as NxApiDtoField[],
    );
  };

  const handleStartEditDto = (e: React.MouseEvent, option: NxDtoItem) => {
    e.stopPropagation();
    setEditingId(option.dto_id);
    setEditValue(option.dto_nm);
  };

  const agDetailColumns: ColDef[] = useMemo(
    () => [
      {
        field: 'fld_nm',
        headerName: t('Field'),
        required: true,
        flex: 0.6,
        minWidth: 120,
        editable: true,
        headerComponentParams: { displayName: 'Field' },
        cellEditor: 'agTextCellEditor',
        cellEditorParams: {
          maxLength: 250,
        },
      },
      {
        field: 'fld_type',
        headerName: t('Type'),
        required: true,
        flex: 0.5,
        minWidth: 120,
        type: 'selectColumn',
        editable: true,
        headerComponentParams: { displayName: 'Type' },
        valueFormatter: (params) => {
          const found = typeOptions?.find(
            (t) => t.intg_cd_val_cntn === params.value,
          );
          return found ? found.intg_cd_val_des : params.value;
        },
        cellEditorParams: {
          options: typeOptions?.map((opt) => ({
            label: opt.intg_cd_val_des,
            value: opt.intg_cd_val_cntn,
          })),
        },
      },
      {
        field: 'stdField',
        headerName: t('Standard Field'),
        flex: 0.7,
        minWidth: 140,
        editable: false,
        headerComponentParams: { displayName: 'Standard Field' },
      },
      {
        field: 'matchedWord',
        headerName: t('Matched Word'),
        flex: 1,
        minWidth: 140,
        editable: false,
        headerComponentParams: { displayName: 'Matched Word' },
      },
      {
        field: 'fld_desc',
        headerName: t('Description'),
        flex: 1.2,
        editable: true,
        cellEditor: 'agTextCellEditor',
        cellEditorParams: {
          maxLength: 500,
        },
      },
      {
        field: 'fld_mand',
        headerName: t('Required Term'),
        width: 140,
        cellStyle: {
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        },
        cellRenderer: (params: any) => {
          const isChecked = params.value === 'Y';
          const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
            const val = event.target.checked ? 'Y' : 'N';
            params.node.setDataValue('fld_mand', val);
            setRowData((prev) => [...prev]);
          };

          return (
            <Checkbox
              sx={{ padding: 0 }}
              checked={isChecked}
              onChange={handleChange}
            />
          );
        },
      },
      {
        headerName: 'Delete',
        pinned: 'right',
        editable: false,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteRowGrid1 },
      },
    ],
    [typeOptions, rowData, dtoList],
  );

  const agFieldColumns: ColDef[] = useMemo(
    () => [
      {
        field: 'fld_nm',
        headerName: t('Field'),
        required: true,
        flex: 0.6,
        minWidth: 120,
        editable: true,
        headerComponentParams: { displayName: 'Field' },
        cellEditor: 'agTextCellEditor',
        cellEditorParams: {
          maxLength: 250,
        },
      },
      {
        field: 'fld_type',
        headerName: t('Type'),
        required: true,
        flex: 0.5,
        minWidth: 120,
        type: 'selectColumn',
        editable: true,
        headerComponentParams: { displayName: 'Type' },
        valueFormatter: (params) => {
          const found = typeOptions?.find(
            (t) => t.intg_cd_val_cntn === params.value,
          );
          return found ? found.intg_cd_val_des : params.value;
        },
        cellEditorParams: {
          options: typeOptions?.map((opt) => ({
            label: opt.intg_cd_val_des,
            value: opt.intg_cd_val_cntn,
          })),
        },
      },
      {
        field: 'stdField',
        headerName: t('Standard Field'),
        flex: 0.7,
        minWidth: 140,
        editable: false,
        headerComponentParams: { displayName: 'Standard Field' },
      },
      {
        field: 'matchedWord',
        headerName: t('Matched Word'),
        flex: 1,
        minWidth: 140,
        editable: false,
        headerComponentParams: { displayName: 'Matched Word' },
      },
      {
        field: 'fld_desc',
        headerName: t('Description'),
        flex: 1.2,
        editable: true,
        cellEditor: 'agTextCellEditor',
        cellEditorParams: {
          maxLength: 500,
        },
      },
      {
        field: 'fld_mand',
        headerName: t('Required Term'),
        width: 140,
        cellStyle: {
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        },
        cellRenderer: (params: any) => {
          const isChecked = params.value === 'Y';
          const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
            const val = event.target.checked ? 'Y' : 'N';
            params.node.setDataValue('fld_mand', val);
            setFieldRowData((prev) => [...prev]);
          };

          return (
            <Checkbox
              sx={{ padding: 0 }}
              checked={isChecked}
              onChange={handleChange}
            />
          );
        },
      },
      {
        headerName: 'Delete',
        pinned: 'right',
        editable: false,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteRowGrid2 },
      },
    ],
    [typeOptions, fieldRowData],
  );

  const handleSaveAll = async () => {
    if (!dtoInfo) return;

    // 1. Get current data from Description Ref
    const currentDesc = descRef.current?.value || '';
    const isDescChanged = currentDesc !== originalDescRef.current;

    // 2. Check change flags on both Grids
    const hasGrid1Changes = rowData.some((f) => f.isFlag);
    const hasGrid2Changes = fieldRowData.some((f) => f.isFlag);

    // 3. VALIDATE required fields (Field Name & Type)
    // Only check rows that are not marked for deletion (isFlag !== 'D')
    const validateFields = async (fields: NxApiDtoField[]) => {
      for (const f of fields) {
        if (f.isFlag && f.isFlag !== 'D') {
          if (!f.fld_nm?.trim()) {
            await showAlert(
              'warning',
              'Validation Error',
              `Please enter Field Name for all rows.`,
            );
            return false;
          }
          if (!f.fld_type) {
            await showAlert(
              'warning',
              'Validation Error',
              `Please select Type for field: ${f.fld_nm}`,
            );
            return false;
          }
        }
      }
      return true;
    };

    // Execute validation for both Grids
    if (
      !(await validateFields(rowData)) ||
      !(await validateFields(fieldRowData))
    ) {
      return; // Stop if validation fails
    }

    // 4. If no changes, close popup
    if (!isDescChanged && !hasGrid1Changes && !hasGrid2Changes) {
      onClose();
      return;
    }

    try {
      setLoading(true);

      const cleanField = (f: any): NxApiDtoFieldReq => ({
        fld_id:
          f.fld_id.startsWith('NEW_') || f.fld_id.startsWith('FIELD_')
            ? ''
            : f.fld_id,
        fld_nm: f.fld_nm || '',
        fld_type: f.fld_type || '',
        fld_desc: f.fld_desc || '',
        fld_mand: f.fld_mand || 'N',
        fld_dto_ref_id: f.fld_dto_ref_id || '',
      });

      const apiCalls = [];

      // --- PARENT DTO (GRID 1) ---
      if (hasGrid1Changes || isDescChanged) {
        const parentPayload: SaveNxApiDtoReq = {
          api_defn_id: dtoInfo.api_defn_id || '',
          api_dto_id: dtoId,
          api_dto_des: currentDesc,
          createNxApiDtoFld: rowData
            .filter((f) => f.isFlag === 'C')
            .map(cleanField),
          updateNxApiDtoFld: rowData
            .filter((f) => f.isFlag === 'U')
            .map(cleanField),
          deleteNxApiDtoFld: rowData
            .filter((f) => f.isFlag === 'D')
            .map(cleanField),
        };
        apiCalls.push(manageNxApiDtoFld(parentPayload));
      }

      // --- DTO (GRID 2) ---
      if (hasGrid2Changes && inputRow.fld_dto_ref_id) {
        const childPayload: SaveNxApiDtoReq = {
          api_defn_id: dtoInfo.api_defn_id || '',
          api_dto_id: inputRow.fld_dto_ref_id,
          api_dto_des: '',
          createNxApiDtoFld: fieldRowData
            .filter((f) => f.isFlag === 'C')
            .map(cleanField),
          updateNxApiDtoFld: fieldRowData
            .filter((f) => f.isFlag === 'U')
            .map(cleanField),
          deleteNxApiDtoFld: fieldRowData
            .filter((f) => f.isFlag === 'D')
            .map(cleanField),
        };
        apiCalls.push(manageNxApiDtoFld(childPayload));
      }

      if (apiCalls.length > 0) {
        await Promise.all(apiCalls);
        await showSnackbar('success', 'Data saved successfully!');
        originalDescRef.current = currentDesc;
        onClose();
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Save Error:', error);
      await showAlert('error', 'Save Error', 'An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  const gridTheme = useMemo(() => {
    return themeQuartz.withParams({
      columnBorder: { style: 'solid' },
      wrapperBorder: false,
    });
  }, []);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
        }}
      >
        <Typography variant="h6" component="div" sx={{ fontWeight: 700 }}>
          {t('Edit Dto')}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <AppLoadingOverlay loading={loading} />

      <DialogContent sx={{ p: 2, minHeight: 550 }} dividers>
        <Box sx={{ mb: 3 }}>
          <SegmentedTabs
            value={activeTab}
            onChange={setActiveTab}
            items={[
              { value: 'desc', label: t('DESCRIPTION') },
              { value: 'detail', label: t('DETAIL') },
            ]}
          />
        </Box>
        <Box sx={{ width: '30%' }}>
          <Typography variant="caption" fontWeight={600}>
            {t('Dto Name')}
          </Typography>
          <TextField
            fullWidth
            size="small"
            value={dtoInfo?.api_dto_nm || ''}
            disabled
          />
        </Box>
        {activeTab === 'desc' && (
          <Box>
            <Typography variant="caption" fontWeight={600}>
              {t('Description')}
            </Typography>
            <TextField
              key={dtoId}
              fullWidth
              multiline
              rows={10}
              inputProps={{ maxLength: 2000 }}
              inputRef={descRef}
              defaultValue={dtoInfo?.api_dto_des || ''}
              placeholder="Enter description..."
            />
          </Box>
        )}

        {activeTab === 'detail' && (
          <Box
            className="ag-theme-alpine"
            style={{ height: 250, width: '100%', marginTop: '20px' }}
          >
            <AgGridReact
              {...defaultGridOptions}
              theme={gridTheme}
              rowData={rowData.filter((f) => f.isFlag !== 'D')}
              columnDefs={agDetailColumns}
              onCellValueChanged={(params) => {
                const { data, colDef } = params;

                if (data.isFlag !== 'C') {
                  data.isFlag = 'U';
                }

                if (
                  ['fld_type', 'fld_nm', 'fld_desc'].includes(colDef.field!)
                ) {
                  const updatedDtoList = rowData
                    .filter((item) => ['OBJ', 'ARR'].includes(item.fld_type))
                    .map((item) => ({
                      api_defn_id: apiDefnIdRef.current,
                      dto_id: item.fld_dto_ref_id || '',
                      dto_nm: item.fld_nm,
                      dto_desc: item.fld_desc || '',
                      is_list: item.fld_type === 'ARR',
                    }));
                  setDtoList(updatedDtoList);
                }
                setRowData([...rowData]);
              }}
            />
          </Box>
        )}

        <Box
          sx={{
            mt: 2,
            borderTop: '1px solid #e0e0e0',
            pt: 0.5,
            borderRadius: 2,
            border: '1px solid #eee',
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="flex-end"
            sx={{
              p: 2,
            }}
          >
            {/* 1. Is List (Disable) */}
            <Box sx={{ width: 100 }}>
              <Typography variant="caption" fontWeight={600}>
                {t('Is List')}
                <Typography component="span" sx={{ color: 'error.main' }}>
                  *
                </Typography>
              </Typography>
              <TextField
                size="small"
                fullWidth
                disabled
                value={inputRow.is_list ? 'True' : 'False'}
                sx={{
                  mt: 0.5,
                  '& .MuiInputBase-root.Mui-disabled': {
                    bgcolor: '#f0f0f0',
                    '& .MuiInputBase-input': {
                      WebkitTextFillColor: 'transparent',
                    },
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <Box
                      sx={{
                        bgcolor: inputRow.is_list ? '#E3F2FD' : '#FFEBEE',
                        color: inputRow.is_list ? '#1976D2' : '#D32F2F',
                        borderRadius: '4px',
                        px: 1.5,
                        py: 0.3,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        width: '100%',
                        textAlign: 'center',
                      }}
                    >
                      {inputRow.is_list ? 'True' : 'False'}
                    </Box>
                  ),
                }}
              />
            </Box>

            {/* 3. Dto Name (Custom Dropdown Layout) */}
            <Box sx={{ width: 350 }}>
              <Typography variant="caption" fontWeight={600}>
                {t('Dto Name')}
                <Typography component="span" sx={{ color: 'error.main' }}>
                  *
                </Typography>
              </Typography>

              {/* Display Box */}
              <Box
                onClick={handleOpenPopover}
                sx={{
                  mt: 0.5,
                  height: '33px',
                  border: '1px solid #ccc',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  px: 1,
                  cursor: 'pointer',
                  bgcolor: 'white',
                  '&:hover': { borderColor: 'black' },
                }}
              >
                <Typography variant="body2" sx={{ flex: 1 }}>
                  {dtoList.find((d) => d.dto_id === inputRow.fld_dto_ref_id)
                    ?.dto_nm || ''}
                </Typography>
                <ArrowDropDownIcon sx={{ color: 'gray' }} />
              </Box>

              <Popover
                open={openDtoName}
                anchorEl={anchorEl}
                onClose={handleClosePopover}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                PaperProps={{
                  sx: {
                    width: 350,
                    mt: 1,
                    borderRadius: '8px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                  },
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    p: '10px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #eee',
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {t('Dto List')}
                    <span style={{ color: '#999' }}>({dtoList.length})</span>
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAdding(true);
                    }}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 700,
                      color: '#FFFFF',
                    }}
                  >
                    {t('ADD DTO')}
                  </Button>
                </Box>

                {/* Input Row when Adding */}
                {isAdding && (
                  <Box
                    sx={{
                      p: '8px 12px',
                      bgcolor: '#f0f7ff',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      borderBottom: '1px solid #e0e0e0',
                    }}
                  >
                    {/* Click Chip to toggle True/False */}
                    <Box
                      onClick={handleToggleIsList}
                      sx={{
                        bgcolor: inputRow.is_list ? '#E0F7FA' : '#FFEBEE',
                        color: inputRow.is_list ? '#006064' : '#C62828',
                        borderRadius: '6px',
                        px: 1.2,
                        py: 0.3,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        minWidth: 50,
                        textAlign: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      {inputRow.is_list ? 'True' : 'False'}
                    </Box>
                    <TextField
                      size="small"
                      fullWidth
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      sx={{
                        bgcolor: 'white',
                        '& .MuiOutlinedInput-root': { height: '30px' },
                      }}
                    />
                    <IconButton size="small" onClick={handleCancelAdd}>
                      <Close fontSize="small" sx={{ color: '#999' }} />
                    </IconButton>
                    <IconButton size="small" onClick={handleSaveNewDto}>
                      <Check fontSize="small" sx={{ color: '#5c5be5' }} />
                    </IconButton>
                  </Box>
                )}

                {/* Option List */}
                <Box sx={{ overflowY: 'auto', flex: 1, maxHeight: 300 }}>
                  {dtoList.map((option) => {
                    const isEditing = editingId === option.dto_id;

                    return (
                      <Box
                        key={option.dto_id}
                        onClick={() => {
                          if (!isEditing) {
                            handleDtoChange(null, option);
                            handleClosePopover();
                          }
                        }}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          p: '8px 12px',
                          cursor: isEditing ? 'default' : 'pointer',
                          borderBottom: '1px solid #f9f9f9',
                          bgcolor: isEditing ? '#fcfcff' : 'transparent',
                          '&:hover': {
                            bgcolor: isEditing ? '#fcfcff' : '#f5f5f5',
                          },
                        }}
                      >
                        {/* Chip True/False */}
                        <Box
                          sx={{
                            bgcolor: option.is_list ? '#E0F7FA' : '#FFEBEE',
                            color: option.is_list ? '#006064' : '#C62828',
                            borderRadius: '4px',
                            px: 1,
                            py: 0.2,
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            minWidth: 45,
                            textAlign: 'center',
                            mr: 1.5,
                          }}
                        >
                          {option.is_list ? 'True' : 'False'}
                        </Box>

                        {/* DISPLAY TEXT OR INPUT WHEN EDITING */}
                        {isEditing ? (
                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ flex: 1 }}
                            alignItems="center"
                          >
                            <TextField
                              size="small"
                              fullWidth
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              onMouseDown={(e) => e.stopPropagation()}
                              inputProps={{ maxLength: 255 }}
                              sx={{
                                bgcolor: 'white',
                                '& .MuiOutlinedInput-root': {
                                  height: '30px',
                                  fontSize: '0.85rem',
                                },
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingId(null);
                              }}
                            >
                              <Close fontSize="small" />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDtoList((prev) =>
                                  prev.map((d) =>
                                    d.dto_id === option.dto_id
                                      ? { ...d, dto_nm: editValue }
                                      : d,
                                  ),
                                );
                                setEditingId(null);
                              }}
                            >
                              <Check fontSize="small" />
                            </IconButton>
                          </Stack>
                        ) : (
                          <>
                            <Typography
                              variant="body2"
                              sx={{ flex: 1, fontWeight: 500 }}
                            >
                              {option.dto_nm}
                            </Typography>

                            {/* ACTION ICONS */}
                            <Stack
                              direction="row"
                              spacing={0.5}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <IconButton
                                size="small"
                                onClick={(e) => handleStartEditDto(e, option)}
                              >
                                <EditIcon
                                  sx={{ fontSize: 16, color: '#757575' }}
                                />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={(e) =>
                                  handleDeleteDto(e, option.dto_id)
                                }
                              >
                                <DeleteIcon
                                  sx={{ fontSize: 16, color: '#757575' }}
                                />
                              </IconButton>
                            </Stack>
                          </>
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Popover>
            </Box>

            {/* 5. Description */}
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" fontWeight={600}>
                {t('Description')}
              </Typography>
              <TextField
                size="small"
                fullWidth
                value={inputRow.fld_desc}
                InputProps={{
                  readOnly: true,
                }}
                onChange={(e) =>
                  setInputRow({ ...inputRow, fld_desc: e.target.value })
                }
                sx={{
                  mt: 0.5,
                  '& .MuiInputBase-root': {
                    bgcolor: '#f0f0f0',
                    cursor: 'not-allowed',
                    '& .MuiInputBase-input': {
                      WebkitTextFillColor: 'rgba(0, 0, 0, 0.38)',
                    },
                    '& fieldset': {
                      borderColor: 'rgba(0, 0, 0, 0.12) !important',
                    },
                  },
                }}
              />
            </Box>

            {/* 6. Button Add */}
            <Button
              variant="text"
              sx={{
                fontWeight: 500,
                fontSize: '13px',
              }}
              startIcon={<AddIcon />}
              onClick={handleAddRow}
            >
              {t('Add Row')}
            </Button>
          </Stack>
          <Box
            className="ag-theme-alpine"
            style={{ height: 300, width: '100%', marginTop: '20px' }}
          >
            <AgGridReact
              {...defaultGridOptions}
              theme={gridTheme}
              rowData={fieldRowData.filter((f) => f.isFlag !== 'D')}
              columnDefs={agFieldColumns}
              onCellValueChanged={(params) => {
                const updatedData = params.data;
                if (updatedData.isFlag !== 'C') {
                  updatedData.isFlag = 'U';
                }
                setFieldRowData([...fieldRowData]);
              }}
            />
          </Box>
        </Box>
      </DialogContent>

      <Box sx={{ p: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button
          variant="contained"
          sx={{ bgcolor: '#5c5be5', px: 4 }}
          onClick={handleSaveAll}
        >
          {t('SAVE')}
        </Button>
      </Box>
    </Dialog>
  );
}
