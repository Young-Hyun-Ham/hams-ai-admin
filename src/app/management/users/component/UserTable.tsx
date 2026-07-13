'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CellValueChangedEvent,
  GridApi,
  GridOptions,
  themeQuartz,
  ValueFormatterParams,
  ValueParserParams,
  ValueSetterParams,
} from 'ag-grid-community';
import { Box, Button, Typography, Divider } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import AddIcon from '@mui/icons-material/Add';
import { ColDef } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { useUserStore } from '@/lib/store/userStore';
import { Option, User } from '@/lib/types/user';
import { useLanguageStore } from '@/lib/store/languageStore';
import useAlert from '@/lib/hooks/useAlert';
export default function UserTable({
  onDelete,
  languageOptions,
  dirtyNodesRef,
  gridApiRef,
}: {
  onDelete: (user_id: string) => void;
  languageOptions: Option[];
  dirtyNodesRef: React.RefObject<Set<string>>;
  gridApiRef: React.RefObject<GridApi | null>;
}) {
  const { t } = useTranslation();
  const { users, removeUser, addUser } = useUserStore();
  const { showConfirm, showAlert } = useAlert();

  const [pendingFocusIndex, setPendingFocusIndex] = useState<number | null>(
    null,
  );
  const onGridReady = useCallback(
    (params: any) => {
      gridApiRef.current = params.api;
    },
    [gridApiRef],
  );
  const getRowId = useCallback((params: any) => params.data.id, []);
  const currentLanguage = useLanguageStore((state) => state.currentLanguage);

  const getUsersState = useCallback(() => {
    return users;
  }, [users]);

  const handleDeleteSelected = useCallback(
    async (user: User) => {
      const confirmed = await showConfirm(
        t('Delete User'),
        t('Are you sure you want to delete this User?'),
      );
      if (!confirmed) return;
      if (user.id) {
        if (user.rowStatus !== 'I') {
          await onDelete(user.id);
        }
        removeUser(user.id);
        dirtyNodesRef.current.delete(user.id);
      }
    },
    [dirtyNodesRef, onDelete, removeUser, showConfirm, t],
  );

  const onCellValueChanged = useCallback(
    async (params: CellValueChangedEvent<User>) => {
      const oldVal = params.oldValue;
      const newVal = params.newValue ?? '';

      if (oldVal === newVal) return;

      useUserStore
        .getState()
        .updateUser(params.data.id, params.colDef.field!, newVal);

      if (params.node.id) {
        dirtyNodesRef.current.add(params.node.id);
      }
    },
    [dirtyNodesRef],
  );

  const requireValueSetter = //useCallback(
    (params: ValueSetterParams, getUsersState: () => User[]): boolean => {
      const newValue = params.newValue;
      const field = params.colDef.field as string;
      if (
        newValue === null ||
        newValue === undefined ||
        String(newValue).trim() === ''
      ) {
        const colName = params.colDef.headerName || params.colDef.field;
        showAlert(
          'error',
          'Validation error',
          `Field "${colName}" cannot be empty!`,
        );
        return false;
      } else if (field == 'usr_id') {
        const users = getUsersState();
        const isDuplicate = users.some((user) => {
          return user.usr_id == newValue;
        });
        if (isDuplicate) {
          showAlert(
            'error',
            'Validation error',
            `User ID "${newValue}" already exists. Please enter a different ID.`,
          );
          //   setPendingFocusIndex(params.node?.rowIndex as number);
          return false;
        }
      }
      if (field && params.data) {
        params.data[field] = newValue;
      }
      return true;
    };
  const columnDefs = useMemo<ColDef<User>[]>(
    () => [
      {
        colId: 'row_selected',
        headerName: '',
        type: 'singleRadioColumn',
        lockPosition: true,
      },
      {
        field: 'use_yn',
        headerName: t('Status'),
        type: 'actionStatus',
        required: true,
      },
      {
        field: 'usr_id',
        headerName: t('User ID'),
        sortable: true,
        minWidth: 150,
        flex: 1,
        cellEditorParams: {
          maxLength: 20,
        },
        required: true,
        editable: (params: any) => params.data.rowStatus === 'I',
        valueSetter: (params: ValueSetterParams) => {
          return requireValueSetter(params, getUsersState);
        },
      },
      {
        field: 'usr_nm',
        headerName: t('User Name'),
        sortable: true,
        minWidth: 190,
        flex: 1,
        cellEditorParams: {
          maxLength: 100,
        },
        editable: true,
        required: true,
      },
      {
        field: 'usr_eml',
        headerName: t('User Email'),
        sortable: true,
        minWidth: 240,
        flex: 1,
        cellEditorParams: {
          maxLength: 50,
        },
        editable: true,
        required: true,
      },
      {
        field: 'mob_fone_nr',
        headerName: t('User Mobile'),
        sortable: true,
        minWidth: 150,
        flex: 1,
        cellEditorParams: {
          maxLength: 20,
        },
        editable: true,
        required: true,
      },
      {
        field: 'lang_tp_cd',
        headerName: t('Language'),
        sortable: true,
        minWidth: 120,
        flex: 1,
        editable: false,
        valueFormatter: (params: ValueFormatterParams) => {
          const item = languageOptions.find((s) => s.value === params.value);
          return item?.label ?? params.value;
        },
        valueParser: (params: ValueParserParams) => {
          const selected = languageOptions.find(
            (opt) => opt.label === params.newValue,
          );
          return selected?.value ?? params.oldValue;
        },
      },
      {
        headerName: t('Delete'),
        minWidth: 80,
        width: 80,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteSelected },
      },
    ],
    [getUsersState, handleDeleteSelected, t, languageOptions],
  );

  const defaultGridTheme = themeQuartz.withParams({
    columnBorder: true,
    wrapperBorder: false,
  });

  // Use default grid options with customizations
  const gridOptions: GridOptions = {
    ...defaultGridOptions,
    onGridReady,
    onCellValueChanged,
    getRowId,
    theme: defaultGridTheme,
    pagination: false,
    rowData: users, // Bind rowData from state
    columnDefs: columnDefs, // Bind column definitions
    noRowsOverlayComponentParams: {
      message: `${t('Please Add User')}`,
    },
  };

  const handleAddUser = () => {
    const id = `new_${Date.now()}`;
    const newRow: User = {
      id: id,
      usr_id: '',
      usr_nm: '',
      mob_fone_nr: '',
      usr_eml: '',
      lang_tp_cd: currentLanguage,
      use_yn: 'Y',
      rowStatus: 'I',
    };
    addUser(newRow);
    setPendingFocusIndex(users.length);
    dirtyNodesRef.current.add(id);
  };
  useEffect(() => {
    if (gridApiRef.current && pendingFocusIndex !== null) {
      gridApiRef.current.ensureIndexVisible(pendingFocusIndex);

      gridApiRef.current.startEditingCell({
        rowIndex: pendingFocusIndex,
        colKey: 'usr_id',
      });

      setPendingFocusIndex(null); // reset
    }
  }, [users, gridApiRef, pendingFocusIndex]);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
        px={1.5}
        py={1}
      >
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Users')}
          <Box component="span">({users.length})</Box>
        </Typography>
        <Button
          startIcon={<AddIcon />}
          sx={{
            fontWeight: 500,
            fontSize: 13,
          }}
          size="small"
          onClick={handleAddUser}
          variant="text"
          color="primary"
        >
          {t('ADD USER')}
        </Button>
      </Box>
      <Divider />
      <AgGridReact
        {...gridOptions}
        stopEditingWhenCellsLoseFocus={true}
        getRowId={(params) => params.data.id}
      />
    </Box>
  );
}
