/* eslint-disable react-hooks/incompatible-library */
'use client';

import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Box, Button, Modal, Typography } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import { ColDef } from 'ag-grid-community';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

import Sidebar from '@/app/management/files/components/SideBarMenuUploadFile';
import { useSideBarFilesStore } from '@/lib/store/filesStore';
import { SearchArea } from '@/components/common/SearchArea';
import InputWithLabel from '@/components/common/Input';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import SelectWithLabel from '@/components/common/Select';
import GridPagination from '@/components/GridPagination/GridPagination';
import { DataListRow, FilterState } from '@/lib/types/intent';
import { nxApiService } from '@/lib/api/services/nxApiService';
import { NxApis } from '@/lib/types/nxApis';
import { Option } from '@/lib/types/chunk';
import { dataService } from '@/lib/api/services/dataService';
import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';
import { CodeSubcodeGroup } from '@/components/common/CodeSubcodeGroup';
import { fetchBizkeyProgram } from '@/lib/utils/commonCodeUtils';
import { intentService } from '@/lib/api/services/intentService';
import { nxApiRouterService } from '@/lib/api/services/nxApiRouterService';
// ==============================================================================
// CONSTANTS
// ==============================================================================

type ApiViewListModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSelectApi: (api: any) => void;
};

// ==============================================================================
// MAIN SCREEN COMPONENT
// ==============================================================================
const ApiRouterScreen = ({
  isOpen,
  onClose,
  onSelectApi,
}: ApiViewListModalProps) => {
  // ----------------------------------------------------------------------
  // HOOKS & STATE INITIALIZATION
  // ----------------------------------------------------------------------
  const { t } = useTranslation();
  const { showConfirm, showSnackbar, hideConfirm } = useAlert();
  type FormRefType = {
    name: string;
    intent: string;
    intentList?: DataListRow[] | undefined;
    stream: string;
    module: string;
    pageTitle: string;
    listener: (isValid: boolean) => void;
  };
  const sharedState = useRef<FormRefType>({
    name: '',
    intent: '',
    intentList: [],
    stream: '',
    module: '',
    pageTitle: '',
    listener: () => {},
  });
  const { setActiveId, setPgmId, setMenuType } = useSideBarFilesStore();
  const { saveRouter, setApiMainParams } = useApiMainStore();
  const router = useRouter();
  const topGridRef = useRef<AgGridReact>(null);
  const prevPaginationRef = useRef({ page: 0, pageSize: 50 });

  const [loading, setLoading] = useState(false);
  const [apiList, setApiList] = useState<NxApis[]>([]);
  const [allPrograms, setAllPrograms] = useState<any[]>([]);
  const [candidateList, setCandidateList] = useState<NxApis[]>([]);
  const [totalRows, setTotalRows] = useState(0);

  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 50,
  });
  const [filter, setFilter] = useState<FilterState>({
    stream: '',
    module: '',
    pageTitle: 'all',
    search: '',
  });

  const { register, handleSubmit, setValue, watch, reset } = useForm({
    defaultValues: { search: '', pageTitle: 'all' },
  });

  // ----------------------------------------------------------------------
  // GRID COLUMN DEFINITIONS
  // ----------------------------------------------------------------------
  const topColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t('Endpoint'), field: 'endPoint', flex: 1, width: 100 },
      { headerName: t('Intent ID'), field: 'intentId', width: 120 },
      { headerName: t('Intent Title'), field: 'intentTil', flex: 1, width: 80 },
      { headerName: t('Button ID'), field: 'buttonId', width: 80 },
      { headerName: t('Description'), field: 'description', flex: 1 },
      { headerName: t('Button Name'), field: 'buttonName', width: 80 },
      { headerName: t('DTO'), field: 'dto', width: 100 },
    ],
    [t],
  );

  const bottomColumnDefs: ColDef[] = useMemo(
    () => [
      { headerName: t('Intent ID'), field: 'intentId' },
      { headerName: t('Endpoint'), field: 'endPoint', flex: 1 },
      {
        headerName: t('Seq.'),
        valueGetter: (params) =>
          params.node?.rowIndex != null ? params.node.rowIndex + 1 : '',
        width: 70,
      },
      { headerName: t('Intent Title'), field: 'intentTil', flex: 1 },
      { headerName: t('Description'), field: 'description', flex: 1 },
    ],
    [candidateList, t],
  );

  // ----------------------------------------------------------------------
  // 3. MASTER DATA & DROPDOWN LOGIC (Page Title Options)
  // ----------------------------------------------------------------------
  const fetchAllPrograms = useCallback(async () => {
    try {
      const raw = await dataService.getProgramList('', '');
      setAllPrograms(raw ?? []);
    } catch (e) {
      console.error('Fetch all programs failed', e);
    }
  }, []);

  useEffect(() => {
    setMenuType('UI');
    setActiveId('');
    setPgmId('');
    fetchAllPrograms();
  }, [setMenuType, setActiveId, setPgmId, fetchAllPrograms]);

  // Dynamically generate dropdown options based on selected stream & module
  const pageTltOptions = useMemo<Option[]>(() => {
    const filtered = allPrograms.filter((p: any) => {
      const matchStream =
        !filter.stream ||
        filter.stream === 'all' ||
        p.strm_cd === filter.stream;
      const matchModule =
        !filter.module || filter.module === 'all' || p.mod_cd === filter.module;
      return matchStream && matchModule;
    });

    const mappedOptions = filtered.map((p: any) => ({
      label: p.pgm_id,
      value: p.pgm_id,
    }));

    return [{ label: t('All') || 'All', value: 'all' }, ...mappedOptions];
  }, [allPrograms, filter.stream, filter.module, t]);

  // ----------------------------------------------------------------------
  // SEARCH & FILTER LOGIC
  // ----------------------------------------------------------------------
  const handleSearchAction = async (data: FilterState) => {
    try {
      setLoading(true);
      data.page = paginationModel.page;
      data.pageSize = paginationModel.pageSize;
      setFilter(data);

      const res = await nxApiService.getNxApisManagement(data);
      setTotalRows(res.length > 0 ? res[0].totalRows : 0);
      setApiList(res);
    } catch (error) {
      console.error('Error fetching Data List: ', error);
    } finally {
      setLoading(false);
    }
  };

  // Triggered when clicking items on the left Sidebar
  const handleClick = (stream: string, module: string) => {
    const newFilter = { stream, module, pageTitle: 'all', search: '', page: 0 };
    setFilter(newFilter);
    setValue('pageTitle', 'all');
    setValue('search', '');
    handleSearchAction(newFilter);
  };

  // Triggered by the Search Button in SearchArea
  const onSubmit = (formData: any) => {
    const updatedFilter = {
      ...filter,
      pageTitle: formData.pageTitle === 'all' ? '' : formData.pageTitle,
      search: formData.search,
      page: 0,
    };
    setFilter(updatedFilter);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    handleSearchAction(updatedFilter);
  };

  // Triggered by the Reset Button in SearchArea
  const handleClear = async () => {
    reset({
      search: '',
      pageTitle: 'all',
    });

    const defaultValue = {
      stream: '',
      module: '',
      pageTitle: 'all',
      search: '',
    };

    setFilter(defaultValue);
    await handleSearchAction(defaultValue);
    topGridRef.current?.api.deselectAll();
    setCandidateList([]);
    setActiveId('');
  };

  // ----------------------------------------------------------------------
  // PAGINATION LOGIC
  // ----------------------------------------------------------------------
  const onPaginationChange = (page: number, pageSize: number) => {
    setPaginationModel((prev) => {
      const adjustedPage = page > 0 ? page - 1 : 0;
      if (prev.page === adjustedPage && prev.pageSize === pageSize) {
        return prev;
      }
      return {
        page: prev.pageSize !== pageSize ? 0 : adjustedPage,
        pageSize: pageSize,
      };
    });
  };

  // Watch for pagination changes and trigger search
  useEffect(() => {
    if (prevPaginationRef.current === paginationModel) return;
    prevPaginationRef.current = paginationModel;
    handleSearchAction(filter);
  }, [paginationModel]);

  // ----------------------------------------------------------------------
  // GRID ROW SELECTION (Candidate List Management)
  // ----------------------------------------------------------------------

  const onRowDataUpdated = useCallback(
    (params: any) => {
      params.api.forEachNode((node: any) => {
        const isExist = candidateList.some((item) => item.id === node.data.id);
        if (isExist) {
          node.setSelected(true, false, 'api');
        }
      });
    },
    [candidateList],
  );

  // Handles manual row selection by the user
  const onRowSelected = useCallback((event: any) => {
    if (event.source === 'api') return;
    // const userActionSources = ['checkboxSelected', 'rowClicked', 'uiSelectAll'];
    // if (!userActionSources.includes(event.source)) return;

    const rowData = event.data;
    const isSelected = event.node.isSelected();

    setCandidateList((prev) => {
      if (isSelected) {
        if (!prev.find((item) => item.id === rowData.id)) {
          return [...prev, rowData];
        }
        return prev;
      } else {
        return prev.filter((item) => item.id !== rowData.id);
      }
    });
  }, []);

  // Handles manual row selection by the user in the candidate grid
  const onCandidateRowSelected = useCallback((event: any) => {
    const userActionSources = ['checkboxSelected', 'rowClicked', 'uiSelectAll'];
    if (!userActionSources.includes(event.source)) return;

    const rowData = event.data;
    const isSelected = event.node.isSelected();

    if (!isSelected) {
      setCandidateList((prev) => prev.filter((item) => item.id !== rowData.id));

      if (topGridRef.current && topGridRef.current.api) {
        topGridRef.current.api.forEachNode((node: any) => {
          if (node.data.id === rowData.id) {
            node.setSelected(false, false, 'api');
          }
        });
      }
    }
  }, []);

  // ----------------------------------------------------------------------
  // ACTION HANDLERS
  // ----------------------------------------------------------------------
  const handleNavigate = (event: { data: NxApis }) => {
    const { id } = event.data;
    setApiMainParams({
      routerId: '',
      apiId: id,
      userQuestion: '',
      paramSetId: '',
    });
    router.push(`/management/api-main`);
  };

  const handleSelectApi = (event: { data: NxApis }) => {
    onSelectApi(event.data);
    onClose();
  };

  const handleOpenCreateModal = () => {
    if (candidateList.length === 0) {
      showSnackbar(
        'error',
        t('Please select at least one API from the candidate list.'),
      );
      return;
    }

    sharedState.current = {
      name: '',
      intent: '',
      stream: '',
      module: '',
      pageTitle: '',
      listener: () => {},
    };

    const Content = () => {
      const [name, setName] = useState(sharedState.current.name);
      const [pageTltOptions, setPageTltOptions] = useState<Option[]>([]);
      const [intentOptions, setIntentOptions] = useState<Option[]>([]);

      const { register, watch, setValue } = useForm({
        defaultValues: {
          stream: '',
          module: '',
          pageTitle: '',
          intent: '',
        },
      });

      const streamValue = watch('stream');
      const moduleValue = watch('module');
      const pageTitleValue = watch('pageTitle');
      const intentValue = watch('intent');

      const loadIntentOptions = async () => {
        try {
          setLoading(true);

          const data: FilterState = {
            stream: streamValue,
            module: moduleValue,
            pageTitle: pageTitleValue,
            search: '',
          };

          const res = await intentService.getIntentDataList(data);

          const options: Option[] = Array.from(
            new Map(
              res.map((item: any) => [
                item.intentId,
                {
                  value: item.intentId,
                  label: item.mainQuestion,
                },
              ]),
            ).values(),
          );

          setIntentOptions(options);
        } catch (err) {
          console.error('Load intent list failed:', err);
        } finally {
          setLoading(false);
        }
      };

      useEffect(() => {
        if (!streamValue) return;
        loadIntentOptions();
      }, [streamValue, moduleValue, pageTitleValue]);

      useEffect(() => {
        if (!streamValue) return;

        (async () => {
          try {
            setLoading(true);

            const data = await fetchBizkeyProgram(
              streamValue,
              moduleValue,
              false,
              true,
            );

            const options: Option[] = (data || []).map((item: any) => ({
              label: item.value || item.pgm_id,
              value: item.value || item.pgm_id,
            }));

            setPageTltOptions(options);
          } catch (err) {
            console.error('Something wrong: ', err);
          } finally {
            setLoading(false);
          }
        })();
      }, [streamValue, moduleValue]);

      useEffect(() => {
        const isValid =
          name.trim().length > 0 &&
          streamValue &&
          moduleValue &&
          pageTitleValue &&
          intentValue;

        sharedState.current.listener(Boolean(isValid));
      }, [name, streamValue, moduleValue, pageTitleValue, intentValue]);

      /* sync sharedState */
      useEffect(() => {
        sharedState.current.stream = streamValue;
        sharedState.current.module = moduleValue;
        sharedState.current.intent = intentValue;
        sharedState.current.pageTitle = pageTitleValue;
      }, [streamValue, moduleValue, intentValue, pageTitleValue]);

      return (
        <Box
          mt={1}
          display="flex"
          flexDirection="column"
          gap={1}
          sx={{ width: '100%' }}
        >
          <CodeSubcodeGroup
            targetCode="ICD00004"
            register={register}
            watch={watch}
            setValue={setValue}
            codeProps={{ isAll: false }}
            subcodeProps={{ isAll: false }}
          />

          <SelectWithLabel
            label={t('Page Title')}
            size="small"
            sx={{ minWidth: 345 }}
            required
            value={pageTitleValue}
            options={pageTltOptions}
            {...register('pageTitle')}
          />

          <SelectWithLabel
            label={t('Intent')}
            size="small"
            required
            value={intentValue || ''}
            options={intentOptions}
            {...register('intent')}
          />
          <InputWithLabel
            required
            fullWidth
            label={t('Router Name')}
            size="small"
            value={name}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const val = e.target.value;

              setName(val);
              sharedState.current.name = val;

              sharedState.current.listener(val.trim().length > 0);
            }}
          />
        </Box>
      );
    };

    const ConfirmButton = () => {
      const [disabled, setDisabled] = useState(
        sharedState.current.name.trim().length === 0,
      );

      useEffect(() => {
        sharedState.current.listener = (isValid: boolean) => {
          setDisabled(!isValid);
        };
      }, []);

      const handleSaveLogic = async () => {
        try {
          setLoading(true);

          const apiIds = candidateList.map((item) => item.id);
          const apiDetailsRes = await nxApiRouterService.getApiDetails(apiIds);

          const payload = {
            routerName: sharedState.current.name,
            intentId: sharedState.current.intent,
            intentList: sharedState.current.intentList,
            stream: sharedState.current.stream,
            module: sharedState.current.module,
            pageTitle: sharedState.current.pageTitle,
            apis: (apiDetailsRes || []).map((item: any, index: number) => ({
              ...item,
              seq: index + 1,
              category: 'API Data',
            })),
          };

          //console.log('Payload Create Router:', payload);

          await saveRouter(payload);

          setApiMainParams({
            routerId: 'ROUTER_TEMP',
            apiId: '',
            userQuestion: '',
            paramSetId: '',
          });

          showSnackbar('success', t('Router created successfully!'));

          if (hideConfirm) hideConfirm();
          router.push(`/management/api-main`);
        } catch (error) {
          console.error('Error creating Router:', error);
          showSnackbar('error', t('Failed to create Router.'));
        } finally {
          setLoading(false);
        }
      };

      return (
        <Button
          variant="contained"
          disabled={disabled}
          onClick={handleSaveLogic}
        >
          {t('Confirm')}
        </Button>
      );
    };

    showConfirm(t('Create API Router'), <Content />, <ConfirmButton />, {
      size: 'sm',
    });
  };

  if (!isOpen) {
    return null;
  }
  // ----------------------------------------------------------------------
  // RENDER (JSX)
  // ----------------------------------------------------------------------
  return (
    <Modal open={isOpen} onClose={onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '100%',
          maxWidth: 1400,
          height: '85vh',
          bgcolor: 'background.paper',
          boxShadow: 24,
          borderRadius: 2,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
        }}
      >
        <AppLoadingOverlay
          loading={loading}
          variant="fullscreen"
          zIndex={2000}
        />
        <Box sx={{ display: 'flex', flex: 1, minHeight: 0, gap: 1 }}>
          <Box>
            <Sidebar title="UI" onMenuClick={handleClick} />
          </Box>
          <Box display={'flex'} flexDirection={'column'} flex={1}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                {t('API View List')}
              </Typography>
              <Button variant="outlined" size="small" onClick={onClose}>
                {t('Close')}
              </Button>
            </Box>
            {/* Top Search & Filter Area */}
            <SearchArea onSubmit={handleSubmit(onSubmit)} onReset={handleClear}>
              <SelectWithLabel
                label={t('Page Title')}
                size="small"
                options={pageTltOptions}
                value={watch('pageTitle') ?? ''}
                {...register('pageTitle')}
                sx={{ width: 160 }}
              />
              <InputWithLabel
                label={t('Search')}
                size="small"
                placeholder=""
                {...register('search')}
                sx={{ width: 160 }}
              />
            </SearchArea>

            {/* Top Main Grid containing APIs */}
            <SectionArea>
              <Typography variant="subtitle1" component="h1" fontWeight="bold">
                {t('API')} <Box component="span">({totalRows})</Box>
              </Typography>
              <Box sx={{ p: 0, width: '100%', height: '100%' }}>
                <AgGridReact
                  {...defaultGridOptions}
                  context={{ highlightReadOnly: false }}
                  rowData={apiList}
                  columnDefs={topColumnDefs}
                  rowSelection={{
                    mode: 'multiRow',
                    checkboxes: true,
                    headerCheckbox: true,
                    enableClickSelection: false,
                  }}
                  ref={topGridRef}
                  getRowId={(params) => params.data.id}
                  onRowDataUpdated={onRowDataUpdated}
                  onRowSelected={onRowSelected}
                  defaultColDef={{
                    ...defaultGridOptions.defaultColDef,
                    resizable: true,
                    wrapHeaderText: true,
                    autoHeaderHeight: true,
                  }}
                  noRowsOverlayComponentParams={{ message: t('No API data') }}
                  onRowDoubleClicked={handleSelectApi}
                />
              </Box>
              <GridPagination
                currentPage={paginationModel.page + 1}
                totalCount={totalRows}
                pageSize={paginationModel.pageSize}
                pageSizeOptions={[50, 100, 200, 500]}
                onPaginationChange={onPaginationChange}
              />
            </SectionArea>

            {/* Bottom Candidate List Grid */}
            {candidateList.length > 0 && (
              <SectionArea sx={{ mt: 1 }}>
                <Box sx={{ p: 0, width: '100%', height: '80%' }}>
                  <Typography
                    variant="subtitle1"
                    component="h1"
                    fontWeight="bold"
                  >
                    {t('API Router Candidate list')}
                    <Box component="span">({candidateList.length || 0})</Box>
                  </Typography>
                  <AgGridReact
                    {...defaultGridOptions}
                    context={{ highlightReadOnly: false }}
                    rowData={candidateList}
                    columnDefs={bottomColumnDefs}
                    defaultColDef={{
                      ...defaultGridOptions.defaultColDef,
                      resizable: true,
                    }}
                    onRowDataUpdated={(params) => {
                      params.api.selectAll();
                    }}
                    getRowId={(params) => params.data.id}
                    rowSelection={{
                      mode: 'multiRow',
                      checkboxes: true,
                      headerCheckbox: false,
                      enableClickSelection: false,
                    }}
                    onRowSelected={onCandidateRowSelected}
                  />
                </Box>
              </SectionArea>
            )}
          </Box>

          {/* Sticky Footer Actions */}
          <FooterArea>
            {candidateList.length > 0 && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleOpenCreateModal}
              >
                {t('Create API Router')}
              </Button>
            )}
          </FooterArea>
        </Box>
      </Box>
    </Modal>
  );
};

export default ApiRouterScreen;
