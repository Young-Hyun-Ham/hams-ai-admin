'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Box, Button } from '@mui/material';
import { useForm } from 'react-hook-form';
import { GridApi } from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

import MenuAccessTable from './component/MenuAccessTable';
import UserTable from './component/UserTable';

import {
  UserSearchParams,
  Option,
  User,
  UpsertUsers,
  UsersReq,
  GridValidateError,
} from '@/lib/types/user';
import { userService } from '@/lib/api/services/userService';
import InputWithLabel from '@/components/common/Input';
import { useUserStore } from '@/lib/store/userStore';
import { languageService } from '@/lib/api/services/languageService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea } from '@/components/common/SearchArea';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import FooterArea from '@/components/common/FooterArea';
import SectionArea from '@/components/common/SectionArea';
import useAlert from '@/lib/hooks/useAlert';

export default function UsersManagementPage() {
  const [loading, setLoading] = useState(false);
  const { showAlert, showSnackbar } = useAlert();
  const [languageOptions, setlanguageOptions] = useState<Option[]>([]);
  // ✅ i18n의 t 함수 사용
  const { t } = useTranslation();
  const dirtyNodesRef = useRef(new Set<string>());
  const gridApiRef = useRef<GridApi | null>(null);
  const { isDirty, setInitialUsers, getInsertUsers, getUpdateUsers } =
    useUserStore();

  const STATUS_COLORS = {
    Y: { bg: '#B9F6CA', color: '#000000DE' },
    N: { bg: '#FECDD2', color: '#D32F2F' },
  };

  const STATUS_OPTIONS = [
    {
      label: 'Active',
      value: 'Y',
      code: 'Active',
      chipColor: STATUS_COLORS.Y,
    },
    {
      label: 'Inactive',
      value: 'N',
      code: 'Inactive',
      chipColor: STATUS_COLORS.N,
    },
  ];

  const { register, handleSubmit, setValue, watch, reset } =
    useForm<UserSearchParams>({
      defaultValues: {
        usr_id: '',
        usr_nm: '',
        use_yn: 'all',
      },
    });

  const handleClear = () => {
    const defaultValues: UserSearchParams = {
      usr_id: '',
      usr_nm: '',
      use_yn: 'all',
    };
    reset(defaultValues);
    onSubmit(defaultValues);
  };

  const onSubmit = async (data: UserSearchParams) => {
    setLoading(true);
    try {
      await fetchData(data);
      if (!gridApiRef.current) return;
      gridApiRef.current.deselectAll();
    } catch (err) {
      showSnackbar('error', 'Something wrong!!!');
    } finally {
      setLoading(false);
    }
  };

  const fetchData = useCallback(
    async (data: UserSearchParams) => {
      try {
        const res = await userService.getUsers(data); // your API endpoint

        // ✅ Ensure each row has a unique id (required by DataGrid)
        const rowsWithId: User[] = res.map((item) => ({
          id: item.usr_id,
          usr_id: item.usr_id,
          usr_nm: item.usr_nm,
          mob_fone_nr: item.mob_fone_nr,
          usr_eml: item.usr_eml,
          lang_tp_cd: item.lang_tp_cd,
          use_yn: item.use_yn,
          rowStatus: 'S',
        }));

        setInitialUsers(rowsWithId);
      } catch (error) {
        throw new Error('Failed to fetch');
      }
    },
    [setInitialUsers],
  );

  const getLanguages = useCallback(async () => {
    const res = await languageService.getLanguages();
    const transformed: Option[] = res.map((item) => ({
      label: `${item.lang_nm}(${item.lang.toUpperCase()})`,
      value: item.lang,
    }));
    setlanguageOptions(transformed);
  }, []);

  const handleValidationError = useCallback(
    async (errors: GridValidateError[]) => {
      if (!gridApiRef.current) return;

      const firstError = errors[0];

      await showAlert('warning', 'Validation error', firstError.message);
      // if (firstError.rowIndex == null) return;

      // gridApiRef.current.ensureIndexVisible(firstError.rowIndex);
      // gridApiRef.current.setFocusedCell(
      //   firstError.rowIndex ?? 0,
      //   firstError.column.field,
      // );
      // gridApiRef.current.startEditingCell({
      //   rowIndex: firstError.rowIndex,
      //   colKey: firstError.column.field,
      // });
    },
    [showAlert],
  );

  const handleValidate = useCallback(
    (userId: string[]) => {
      const invalidRows: GridValidateError[] = [];
      dirtyNodesRef.current.forEach((rowId) => {
        if (!userId.includes(rowId) || !gridApiRef.current) return;
        const node = gridApiRef.current.getRowNode(rowId);
        if (!node) return;
        const REQUIRED_FIELDS = [
          { field: 'use_yn', header: t('Status') },
          { field: 'usr_id', header: t('User ID') },
          { field: 'usr_nm', header: t('User Name') },
          { field: 'usr_eml', header: t('User Email') },
          { field: 'mob_fone_nr', header: t('User Mobie') },
          { field: 'lang_tp_cd', header: t('Language') },
        ];

        const emailRegex =
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        let message = '';
        const errors = REQUIRED_FIELDS.find((columns) => {
          if (node.data[columns.field].trim() === '') {
            message = `${columns.header} must not be empty.`;
            return true;
          } else if (
            columns.field == 'usr_eml' &&
            !emailRegex.test(node.data['usr_eml'].trim())
          ) {
            message = `${columns.header} invalid!`;
            return true;
          }

          return false;
        });

        if (errors) {
          invalidRows.push({
            rowIndex: node.rowIndex,
            column: errors,
            message: message,
          });
        }
      });
      if (invalidRows.length > 0) {
        handleValidationError(invalidRows);
        return false;
      }
      return true;
    },
    [handleValidationError, t],
  );

  const handleSaveAction = useCallback(async () => {
    try {
      setLoading(true);
      const userId: string[] = [];
      const insertUsers: UpsertUsers[] = getInsertUsers().map((user) => {
        userId.push(user.id);
        return {
          usr_id: user.usr_id,
          usr_nm: user.usr_nm,
          usr_pwd: '1234',
          mob_fone_nr: user.mob_fone_nr,
          usr_eml: user.usr_eml,
          lang_tp_cd: user.lang_tp_cd,
          use_yn: user.use_yn,
        };
      });
      const updateUsers = getUpdateUsers().map((user) => {
        userId.push(user.id);
        return {
          usr_id: user.usr_id,
          usr_nm: user.usr_nm,
          usr_pwd: '',
          mob_fone_nr: user.mob_fone_nr,
          usr_eml: user.usr_eml,
          lang_tp_cd: user.lang_tp_cd,
          use_yn: user.use_yn,
        };
      });
      const usersReq: UsersReq = {
        insert_users: insertUsers,
        update_users: updateUsers,
      };
      if (insertUsers.length + updateUsers.length > 0) {
        if (!handleValidate(userId)) return;
        const res = await userService.upsertUsers(usersReq).catch((error) => {
          const message =
            error.status == 409 ? error.message : t('Failed to Save');
          showSnackbar('error', message);
          throw new Error(error.message);
        });
        await fetchData({
          use_yn: watch('use_yn'),
          usr_id: watch('usr_id'),
          usr_nm: watch('usr_nm'),
        });
        dirtyNodesRef.current.clear();
      } else {
        showAlert('info', '', t('No changes to save.'));
      }
      showSnackbar('success', t('User information saved successfully'));
    } catch (error) {
      console.error('Failed to Save', error);
    } finally {
      setLoading(false);
    }
  }, [
    fetchData,
    getInsertUsers,
    getUpdateUsers,
    handleValidate,
    showAlert,
    showSnackbar,
    t,
  ]);

  const handleDeleteAction = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const res = await userService.deleteUsers([id]);
    } catch (error) {
      console.error('Error delete Users: ', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = async () => {
      setLoading(true);
      try {
        await getLanguages();
        await fetchData({ usr_id: '', usr_nm: '', use_yn: 'all' });
        dirtyNodesRef.current.clear();
      } catch (error) {
        console.error('Initial load error:', error);
      } finally {
        setLoading(false);
      }
    };
    initialLoad();
  }, [fetchData, getLanguages]);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      {/* Loading Spinner */}
      <AppLoadingOverlay loading={loading} />

      {/* Search */}
      <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
        <MultiSelectWithLabel
          label={t('Status')}
          size="small"
          sx={{ minWidth: 160 }}
          value={watch('use_yn') ?? ''}
          options={STATUS_OPTIONS}
          isChip="Y"
          {...register('use_yn')}
        />
        <InputWithLabel
          label={t('User ID')}
          sx={{ minWidth: 320 }}
          size="small"
          maxLengthInput={20}
          placeholder={t('Please enter User ID')}
          {...register('usr_id')}
        />
        <InputWithLabel
          label={t('User Name')}
          sx={{ minWidth: 320 }}
          size="small"
          maxLengthInput={100}
          placeholder={t('Please enter User Name')}
          {...register('usr_nm')}
        />
      </SearchArea>
      <Box
        display="flex"
        flexDirection={'row'}
        flex={1}
        gap={1.5}
        pt={1.5}
        minHeight={0}
        overflow="hidden"
      >
        <SectionArea flex={7}>
          <UserTable
            onDelete={handleDeleteAction}
            languageOptions={languageOptions}
            dirtyNodesRef={dirtyNodesRef}
            gridApiRef={gridApiRef}
          />
        </SectionArea>
        <SectionArea flex={3}>
          <MenuAccessTable />
        </SectionArea>
      </Box>
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          disabled={!isDirty}
          onClick={handleSaveAction}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
