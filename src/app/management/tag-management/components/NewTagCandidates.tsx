'use client';

import { Box, Button, Typography, Stack } from '@mui/material';
import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, useForm } from 'react-hook-form';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import SettingsIcon from '@mui/icons-material/Settings';

import ParameterSettingsModal from './ParameterSettingsModal';

import { tagService } from '@/lib/api/services/tagService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import {
  TagCandidateSearchParams,
  TagCandidateItem,
  TagCandidateRegisterPayload,
} from '@/lib/types/tag';
import useAlert from '@/lib/hooks/useAlert';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { SearchArea as Search } from '@/components/common/SearchArea';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { Option } from '@/lib/types/chunk';
import SectionArea from '@/components/common/SectionArea';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import GridPagination from '@/components/GridPagination/GridPagination';
import DateRangePicker from '@/components/common/DateRangePicker';
import { DeleteIcon } from '@/app/builder/components/icons/Icons';

interface SearchAreaProps {
  onSearch?: (data: any) => void;
  setLoading?: (loading: boolean) => void;
}

let cachedTypeOfJudgmentResponse: any[] | null = null;

const SearchArea = ({ onSearch, setLoading }: SearchAreaProps) => {
  const { t } = useTranslation();
  const [typeOfJudmentOptions, setTypeOfJudmentOptions] = useState<Option[]>([
    { label: t('All'), value: '' },
  ]);
  const [standardRegistrationOptions, setStandardRegistrationOptions] =
    useState<Option[]>([
      { label: t('All'), value: '' },
      { label: t('Yes'), value: 'Y' },
      { label: t('No'), value: 'N' },
    ]);

  useEffect(() => {
    const fetchTypeOfJudgment = async () => {
      if (cachedTypeOfJudgmentResponse) {
        const options: Option[] = [
          { label: t('All'), value: '' },
          ...cachedTypeOfJudgmentResponse.map((item: any) => ({
            label: item.intg_cd_val_des || item.intg_cd_val_cntn,
            value: item.intg_cd_val_cntn,
          })),
        ];
        setTypeOfJudmentOptions(options);
        return;
      }

      try {
        if (setLoading) setLoading(true);
        const res = await commonCodeService.getDetailCodeList('ICD00037');
        cachedTypeOfJudgmentResponse = res;
        const options: Option[] = [
          { label: t('All'), value: '' },
          ...res.map((item) => ({
            label: item.intg_cd_val_des || item.intg_cd_val_cntn,
            value: item.intg_cd_val_cntn,
          })),
        ];
        setTypeOfJudmentOptions(options);
      } catch (error) {
        console.error('Failed to fetch Type of judgment options:', error);
      } finally {
        if (setLoading) setLoading(false);
      }
    };
    fetchTypeOfJudgment();
  }, [t, setLoading]);

  const { register, control, handleSubmit, setValue, watch, reset } = useForm<{
    candTpCd: string;
    stdApplYn: string;
    dmnTagCandNm: string;
    dateOfCreation: {
      start: Date | null;
      end: Date | null;
    };
  }>({
    defaultValues: {
      candTpCd: '',
      stdApplYn: '',
      dmnTagCandNm: '',
      dateOfCreation: {
        start: new Date(new Date().setDate(new Date().getDate() - 7)),
        end: new Date(),
      },
    },
  });

  const onSubmit = async (data: any) => {
    if (onSearch) {
      onSearch(data);
    }
  };

  const handleClear = () => {
    const defaultValues = {
      candTpCd: '',
      stdApplYn: '',
      dmnTagCandNm: '',
      dateOfCreation: {
        start: new Date(new Date().setDate(new Date().getDate() - 7)),
        end: new Date(),
      },
    };
    reset(defaultValues);
    if (onSearch) {
      onSearch(defaultValues);
    }
  };

  return (
    <Search onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
      <SelectWithLabel
        label={t('Type')}
        size="small"
        displayEmpty
        sx={{ minWidth: 150 }}
        value={watch('candTpCd')}
        options={typeOfJudmentOptions}
        {...register('candTpCd')}
      />
      <SelectWithLabel
        label={t('Standard registration')}
        size="small"
        displayEmpty
        sx={{ minWidth: 150 }}
        value={watch('stdApplYn')}
        options={standardRegistrationOptions}
        {...register('stdApplYn')}
      />
      <InputWithLabel
        label={t('Search')}
        sx={{ minWidth: 250 }}
        size="small"
        placeholder={t('Term name or ID search')}
        {...register('dmnTagCandNm')}
      />
      <Controller
        name="dateOfCreation"
        control={control}
        render={({ field }) => (
          <DateRangePicker
            label={t('Execution Duration')}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </Search>
  );
};

const getDefaultHeadword = (item: TagCandidateItem) => {
  if (item.cand_tp_cd === 'STD') return item.dmn_tag_cand_des || '';

  const recommends = item.recommends || [];
  if (recommends.length === 0) return '';

  const appliedRcmd = recommends.find((s) => s.dmn_tag_appl_yn === 'Y');
  if (appliedRcmd) return appliedRcmd.dmn_tag_nm;

  const topRcmd = recommends.reduce(
    (max, current) => (current.sim_sc > max.sim_sc ? current : max),
    recommends[0],
  );
  return topRcmd.dmn_tag_nm;
};

const getDefaultRcmdId = (item: TagCandidateItem) => {
  if (item.cand_tp_cd === 'STD') return '';

  const recommends = item.recommends || [];
  if (recommends.length === 0) return '';

  const appliedRcmd = recommends.find((s) => s.dmn_tag_appl_yn === 'Y');
  if (appliedRcmd) return appliedRcmd.dmn_tag_id || '';

  const topRcmd = recommends.reduce(
    (max, current) => (current.sim_sc > max.sim_sc ? current : max),
    recommends[0],
  );
  return topRcmd.dmn_tag_id || '';
};

export default function NewTagCandidates() {
  const { t } = useTranslation(); // i18n
  const { showConfirm, showAlert, showSnackbar } = useAlert();
  // --- State Declarations ---
  const [loading, setLoading] = useState<boolean>(false);
  const [candList, setCandList] = useState<TagCandidateItem[]>([]);
  const [isOpenPopup, setOpenPopup] = useState<boolean>(false);
  const gridRef = useRef<AgGridReact>(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 50,
  });
  const [totalRows, setTotalRows] = useState(0);
  const lastSearchParams = useRef<TagCandidateSearchParams | null>(null);

  const fetchTagCandidates = async (searchParams: TagCandidateSearchParams) => {
    try {
      setLoading(true);
      lastSearchParams.current = searchParams;
      const res = await tagService.getSearchTagCand(searchParams);
      const processedItems = res.items.map((item) => ({
        ...item,
        _custom_headword:
          (item as any)._custom_headword || getDefaultHeadword(item),
        _custom_rcmd_id:
          (item as any)._custom_rcmd_id || getDefaultRcmdId(item),
      }));
      setCandList(processedItems);
      setTotalRows(res.total || 0);
    } catch (error) {
      console.error('Failed to fetch tag candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInitial = useCallback(
    (data: any) => {
      const params: TagCandidateSearchParams = {
        cand_tp_cd: data?.candTpCd || undefined,
        std_appl_yn: data?.stdApplYn || undefined,
        dmn_tag_cand_nm: data?.dmnTagCandNm || undefined,
        frm_dt: data?.dateOfCreation?.start
          ? [
              data.dateOfCreation.start.getFullYear(),
              String(data.dateOfCreation.start.getMonth() + 1).padStart(2, '0'),
              String(data.dateOfCreation.start.getDate()).padStart(2, '0'),
            ].join('-')
          : undefined,
        to_dt: data?.dateOfCreation?.end
          ? [
              data.dateOfCreation.end.getFullYear(),
              String(data.dateOfCreation.end.getMonth() + 1).padStart(2, '0'),
              String(data.dateOfCreation.end.getDate()).padStart(2, '0'),
            ].join('-')
          : undefined,
        page: paginationModel.page + 1,
        page_size: paginationModel.pageSize,
      };
      fetchTagCandidates(params);
    },
    [paginationModel.page, paginationModel.pageSize],
  );

  useEffect(() => {
    const defaultStart = new Date();
    defaultStart.setDate(defaultStart.getDate() - 7);

    const handle = requestAnimationFrame(() => {
      handleSearchInitial({
        candTpCd: '',
        stdApplYn: '',
        dmnTagCandNm: '',
        dateOfCreation: {
          start: defaultStart,
          end: new Date(),
        },
      });
    });
    return () => cancelAnimationFrame(handle);
  }, [handleSearchInitial]);

  const handleDeleteSingle = async (data: TagCandidateItem) => {
    const confirmed = await showConfirm(
      t('Delete Item'),
      t('Are you sure you want to delete this item?'),
    );
    if (!confirmed) return;

    try {
      setLoading(true);
      await tagService.deleteTagCandidates([data.dmn_tag_cand_id]);
      showSnackbar('success', t('Delete successful.'));
      if (lastSearchParams.current) {
        fetchTagCandidates(lastSearchParams.current);
      }
    } catch (error) {
      console.error('Delete failed:', error);
      showSnackbar('error', t('Delete failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    const selectedNodes = gridRef.current?.api.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) {
      await showAlert(
        'warning',
        t('Notice'),
        t('Please select at least one item to delete.'),
      );
      return;
    }

    const confirmed = await showConfirm(
      t('Delete Items'),
      t('Are you sure you want to delete the selected {{count}} items?', {
        count: selectedNodes.length,
      }),
    );

    if (!confirmed) return;

    const ids = selectedNodes.map((node) => node.data.dmn_tag_cand_id);

    try {
      setLoading(true);
      await tagService.deleteTagCandidates(ids);
      showSnackbar('success', t('Delete successful.'));
      if (lastSearchParams.current) {
        fetchTagCandidates(lastSearchParams.current);
      }
    } catch (error) {
      console.error('Bulk delete failed:', error);
      showSnackbar('error', t('Delete failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterChange = async (
    data: TagCandidateItem,
    checked: boolean,
    gridParams?: ICellRendererParams,
  ) => {
    const recommends = data.recommends || [];
    let currentHeadword = (data as any)._custom_headword;
    if (!currentHeadword && recommends.length > 0) {
      currentHeadword = getDefaultHeadword(data);
    }

    if (checked) {
      if (data.cand_tp_cd === 'STD') {
        if (!currentHeadword?.trim()) {
          await showAlert(
            'warning',
            t('Notice'),
            t('Please enter the recommended headword.'),
          );
          return false;
        }
        if (currentHeadword.length > 1000) {
          await showAlert(
            'warning',
            t('Notice'),
            t('Recommended headword is too long (max 1000 characters).'),
          );
          return false;
        }
      }
    }

    const confirmed = await showConfirm(
      t('Confirm'),
      checked
        ? t('Do you want to register this item?')
        : t('Do you want to un-register this item?'),
    );

    if (!confirmed) {
      if (gridParams) {
        gridParams.api.refreshCells({
          rowNodes: [gridParams.node],
          force: true,
        });
      }
      return false;
    }
    try {
      setLoading(true);

      let dmn_tag_cand_seq: number | null | undefined;
      if (data.cand_tp_cd === 'STD') {
        dmn_tag_cand_seq = null;
      } else if (currentHeadword && recommends.length > 0) {
        const matched = recommends.find(
          (r: any) => r.dmn_tag_nm === currentHeadword,
        );
        if (matched) {
          dmn_tag_cand_seq = matched.dmn_tag_cand_seq;
        }
      }

      const payload: TagCandidateRegisterPayload = {
        dmn_tag_cand_id: data.dmn_tag_cand_id,
        dmn_tag_cand_desc: '',
        is_register: checked,
        dmn_tag_cand_seq: dmn_tag_cand_seq,
        rcmd_dmn_tag_id: (data as any)._custom_rcmd_id || null,
      };

      if (data.cand_tp_cd === 'STD') {
        payload.dmn_tag_cand_desc = currentHeadword || '';
      }

      await tagService.registerTagCandidate(payload);

      showSnackbar(
        'success',
        checked
          ? t('Item registered successfully.')
          : t('Item un-registered successfully.'),
      );

      // Refresh to update UI
      if (lastSearchParams.current) {
        await fetchTagCandidates(lastSearchParams.current);
      }
      return true;
    } catch (error) {
      console.error('Registration update failed:', error);
      showSnackbar('error', t('Update failed.'));
      // Refresh to revert UI or handle error
      if (lastSearchParams.current) {
        await fetchTagCandidates(lastSearchParams.current);
      }
    } finally {
      setLoading(false);
    }
  };

  const columnDefs: ColDef<TagCandidateItem>[] = useMemo(
    () => [
      {
        minWidth: 150,
        field: 'dmn_tag_cand_id',
        headerName: t('ID'),
        type: 'chipCell',
        cellRendererParams: {
          chipConfig: {
            column: 'dmn_tag_id',
          },
        },
      },
      {
        flex: 1.5,
        minWidth: 200,
        field: 'dmn_tag_cand_nm',
        headerName: t('New Terminology'),
        cellStyle: { fontWeight: 'bold' },
        sortable: true,
        filter: true,
      },
      {
        minWidth: 120,
        maxWidth: 120,
        field: 'cand_tp_nm',
        headerName: t('Decision Type'),
        type: 'chipCell',
        cellRendererParams: {
          chipConfig: {
            column: 'cand_tp_nm',
          },
        },
        sortable: false,
      },
      {
        flex: 1,
        colId: 'recommended_headword',
        valueGetter: (params) => {
          if ((params.data as any)?._custom_headword) {
            return {
              type: 'NODE',
              text: (params.data as any)._custom_headword,
            };
          }
          const recommends = params.data?.recommends;
          let text = '';
          if (recommends && recommends.length > 0) {
            text = getDefaultHeadword(params.data as TagCandidateItem);
          }
          return { type: 'NODE', text };
        },
        headerName: t('Recommended Headword'),
        type: 'selectAndTextCell',
      },
      {
        width: 100,
        minWidth: 100,
        valueGetter: (params) => {
          if (params.data?.cand_tp_cd === 'STD') return '-';
          const headwordVal = params.getValue('recommended_headword');
          const currentText = headwordVal?.text || '';
          const recommends = params.data?.recommends;
          if (recommends && currentText) {
            const matchedSynm = recommends.find(
              (s: any) => s.dmn_tag_nm === currentText,
            );
            if (matchedSynm) {
              return matchedSynm.sim_sc;
            }
          }
          return 0;
        },
        headerName: t('Score'),
        sortable: true,
        filter: true,
        cellStyle: (params: any) => {
          if (params.value === '-') return { color: 'rgba(0, 0, 0, 0.6)' };
          const value = parseFloat(params.value);
          if (value > 0) {
            return { color: '#2e7d32' };
          } else if (value < 0) {
            return { color: '#d32f2f' };
          }
          return { color: 'rgba(0, 0, 0, 0.6)' };
        },
      },
      {
        field: 'std_appl_yn',
        headerName: t('Registration'),
        type: 'switchCell',
      },
      {
        width: 160,
        minWidth: 160,
        field: 'cre_dt',
        type: 'dateTimeColumn',
        sortable: true,
        headerName: t('Creation Date'),
      },
      {
        width: 60,
        minWidth: 60,
        headerName: t('Del'),
        type: 'deleteIcon',
        cellRendererParams: (params: any) => ({
          onDelete: (data: any) => params.context.onDeleteSingle(data),
        }),
        sortable: false,
      },
    ],
    [t],
  );

  const onPaginationChange = (page: number, pageSize: number) => {
    const adjustedPage = page > 0 ? page - 1 : 0;
    setPaginationModel({
      page: adjustedPage,
      pageSize: pageSize,
    });

    if (lastSearchParams.current) {
      const params = {
        ...lastSearchParams.current,
        page: page,
        page_size: pageSize,
      };
      fetchTagCandidates(params);
    }
  };

  const handleSearch = (data: any) => {
    handleSearchInitial(data);
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .ag-theme-alpine .ag-cell, 
            .ag-theme-material .ag-cell {
              display: flex !important;
              align-items: center !important;
              justify-content: flex-start; 
            }
            .centered-cell {
              justify-content: center !important;
            }
            `,
        }}
      />
      <AppLoadingOverlay loading={loading} />
      <SearchArea onSearch={handleSearch} setLoading={setLoading} />
      <SectionArea>
        <Box display="flex" flexDirection="row" justifyContent="space-between">
          <Typography variant="subtitle1" component="h1" fontWeight="bold">
            {t('World')}
            <Box component="span">({totalRows})</Box>
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<SettingsIcon />}
              variant="text"
              onClick={() => setOpenPopup(true)}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '13px',
                color: '#334155',
                '&:hover': {
                  borderColor: '#c7c7c7',
                  backgroundColor: '#f8f9fa',
                },
              }}
            >
              {t('Setting')}
            </Button>
            <Button
              size="small"
              variant="text"
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '13px',
                color: '#ef4444',
                '&:hover': {
                  borderColor: '#c7c7c7',
                  backgroundColor: '#f8f9fa',
                },
              }}
              startIcon={<DeleteIcon />}
              onClick={handleDeleteSelected}
            >
              {t('Delete')}
            </Button>
          </Stack>
        </Box>

        <Box className="ag-theme-alpine" sx={{ height: '85%', width: '100%' }}>
          <AgGridReact
            {...defaultGridOptions}
            ref={gridRef}
            pagination={false}
            // Data & Columns
            rowData={candList}
            columnDefs={columnDefs}
            // Identity & Selection
            // getRowId={(params) => params.data.id.toString()}
            context={{
              highlightReadOnly: false,
              onDeleteSingle: handleDeleteSingle,
              onRegisterChange: handleRegisterChange,
            }}
            rowSelection={{
              mode: 'multiRow',
              checkboxes: true,
              headerCheckbox: true,
              enableClickSelection: false,
            }}
            onSelectionChanged={() => {}}
            // Events
            onRowDoubleClicked={(params) => {}}
          />
        </Box>
        {/* Grid Pagination Component */}
        <Box sx={{ borderTop: '1px solid #e0e0e0' }}>
          <GridPagination
            currentPage={paginationModel.page + 1}
            totalCount={totalRows}
            pageSize={paginationModel.pageSize}
            pageSizeOptions={[50, 100, 200, 500]}
            onPaginationChange={onPaginationChange}
          />
        </Box>
      </SectionArea>
      <ParameterSettingsModal open={isOpenPopup} setOpen={setOpenPopup} />
    </Box>
  );
}
