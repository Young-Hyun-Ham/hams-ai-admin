'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AddCircle } from '@mui/icons-material';
import { Box, Button, IconButton, Typography } from '@mui/material';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import BuildIcon from '@mui/icons-material/Build';
import { format } from 'date-fns';

import { useBuilderStore } from '../../store/index';
import { Scenario } from '../../types/types';
import { ScenarioCard } from '../../components/ScenarioCard';
import Sidebar from '../../components/SideBarMenuUploadFile';

import { COLORS } from '@/lib/theme';
import SelectWithLabel from '@/components/common/Select';
import InputWithLabel from '@/components/common/Input';
import { formatDateTime } from '@/lib/utils/Utils';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { useSideBarFilesStore } from '@/lib/store/filesStore';

const SCENARIO_SEARCH_OPTIONS = [{ label: 'Scenario Name', value: 'scenario' }];

type SearchFilter = {
  type?: string;
  name?: string;
};

type MODE = 'create' | 'edit' | null;

// ===========================================
type ScenarioItem = Scenario & {
  groupId?: string;
  versions?: string;
  isDistribute?: boolean;
};

// ===========================================

const ScenarioList = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<MODE>(null);
  const [selectedScenario, setSelectedScenario] = useState(false);
  const [selectedScenarioId, setSelectedScenarioId] = useState('');

  const {
    scenario,
    setScenario,
    scenarios,
    setScenarios,
    fetchScenario,
    fetchScenarios,
    createScenario,
    patchScenario,
    deleteScenario,
    cloneScenario,
    setNodes,
    setEdges,
    setStartNodeId,
  } = useBuilderStore() as any;

  const {
    register,
    handleSubmit,
    reset,
    getValues: getSearchValues,
  } = useForm<SearchFilter>({
    defaultValues: {
      type: 'scenario',
      name: '',
    },
  });
  const onSubmit = (data?: SearchFilter) => {
    console.log('search data : ', data);
    loadAll([fetchData(data)]);
  };

  const loadAll = useCallback(async (tasks: any) => {
    setLoading(true);
    try {
      await Promise.all(tasks);
    } catch (err) {
      alert('Something wrong!!!');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchData = useCallback(
    async (filters?: SearchFilter) => {
      try {
        setMode(null);
        setSelectedScenario(false);
        const data: any = await fetchScenarios(filters);
        setScenarios(data);
      } catch (error) {
        console.error('Error fetching rows:', error);
        throw new Error('Failed to fetch');
      }
    },
    [scenarios, setScenarios],
  );

  useEffect(() => {
    onSubmit();
  }, []);

  const {
    register: formRegister,
    handleSubmit: handleFormSubmit,
    reset: formReset,
    control,
    getValues,
    setValue,
  } = useForm<any>({
    defaultValues: {
      id: '',
      name: '',
      description: '',
      created_at: '',
      updated_at: '',
      last_used_at: '',
    },
  });
  const onFormSubmit = (data?: any) => {
    console.log(data);
  };

  useEffect(() => {
    const getScenario = async () => {
      try {
        setLoading(true);
        setSelectedScenario(true);

        const [scenarioData] = await Promise.all([fetchScenario(scenario?.id)]);

        if (scenarioData) {
          formReset({
            id: scenarioData.id,
            name: scenarioData.name,
            description: scenarioData.description,
            created_at: formatDateTime(scenarioData.created_at),
            updated_at: formatDateTime(scenarioData.updated_at),
            last_used_at: formatDateTime(scenarioData.updated_at),
          });
        }
      } catch (e: any) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (mode === 'edit') {
      getScenario();
    } else {
      const createData: any[] = scenarios.filter((item: any) => !item.id);
      formReset({
        id: createData[0]?.id ?? '',
        name: createData[0]?.name ?? '',
        description: createData[0]?.description ?? '',
        created_at: formatDateTime(createData[0]?.created_at) ?? '',
        updated_at: formatDateTime(createData[0]?.updated_at) ?? '',
        last_used_at: formatDateTime(createData[0]?.updated_at) ?? '',
      });
    }
  }, [mode, scenario?.id, scenarios, formReset]);

  // =================================================================
  // left side bar menu state
  const {
    setActiveId,
    searchParam,
    pgmId,
    stream,
    module,
    setSearchParam,
    setPgmId,
    setMenuType,
  } = useSideBarFilesStore();

  const reSubmit = async (
    stream: string,
    module: string,
    pgmId: string,
    searchParam: string,
  ) => {
    const newFilter = {
      stream,
      module,
      pageTitle: pgmId,
      search: searchParam,
      page: 0,
    };
    // setFilter(newFilter);
    setValue('search', searchParam);
    // await handleSearchAction(newFilter);
    setPgmId('');
    setSearchParam('');
  };

  // Triggered when clicking items on the left Sidebar
  const handleClick = (
    stream: string,
    module: string,
    isLeaf: boolean,
    pgmId: string,
  ) => {
    // console.log('=============>', stream, module, isLeaf, pgmId);
    onSubmit(getSearchValues());
  };

  useEffect(() => {
    setMenuType('UI_DEEP');
    if (pgmId) {
      reSubmit(stream, module, pgmId, searchParam);
    } else {
      setActiveId('');
    }
  }, [setMenuType, setActiveId, setPgmId]);
  // =================================================================

  const handleSelectScenario = async (data?: Scenario) => {
    // console.log('select scenario ==================> : ', data);
    setMode(data?.id ? 'edit' : 'create');
    setSelectedScenario(true);
    setScenario(data);
    setSelectedScenarioId(data?.id ?? '');
  };

  const handleAddScenario = async () => {
    const isChk = scenarios.some((item: any) => !item.id);
    if (isChk) return;

    formReset({
      id: '',
      name: '',
      description: '',
      created_at: '',
      updated_at: '',
      last_used_at: '',
    });

    const data: Scenario = {
      name: '',
      description: '',
    };
    await setScenarios([data, ...scenarios]);

    setMode('create');
    setSelectedScenario(true);
    setScenario(data);
    setSelectedScenarioId('');
  };

  const handleMoveUIPathScenario = async (data?: Scenario) => {
    if (data?.id) {
      setMode(null);
      setScenario(data);
      router.push(`/builder/scenario-uipath`);
    }
  };

  const handleMoveScenario = async (data?: Scenario) => {
    if (data?.id) {
      setMode(null);
      setScenario(data);
      router.push(`/builder/react-flow/scenario-detail`);
    }
  };

  const handleVersionViewScenario = async (data?: Scenario) => {
    if (data?.id) {
      setMode(null);
      setScenario(data);
      setEdges([]);
      setStartNodeId(null);
      router.push(`/builder/react-flow/scenario-view`);
    }
  };

  const handleEditScenario = async (data: Scenario) => {
    setMode('edit');
    setScenario(data);
    setSelectedScenarioId(data?.id ?? '');
  };

  const handleDeleteScenario = async (data?: Scenario) => {
    // console.log('==========================> Delete : ', data);
    const deleteDatas: string[] = [];
    deleteDatas.push(data?.id ?? '');
    await deleteScenario(deleteDatas);
    onSubmit();
  };

  const handleSaveScenario = async () => {
    const payload = {
      ...getValues(),
      id: scenario.id,
    };
    // console.log('==========================> save : ', mode, payload);
    if (mode === 'edit') {
      const { name, nodes, edges, start_node_id, ...patchData } = payload;
      await patchScenario(patchData);
    } else {
      await createScenario(payload);
    }
    onSubmit();
  };

  const handleDataChange = (type: string, data: string) => {
    const selectedId = scenario.id;

    setScenarios(
      scenarios.map((s: Scenario) => {
        if (selectedId && s.id === selectedId) {
          return { ...s, [type]: data };
        }
        if (!selectedId && !s.id) {
          return { ...s, [type]: data };
        }
        return s;
      }),
    );
  };

  const handleCloneScenario = async (data: Scenario) => {
    const resData = await fetchScenario(data?.id);
    const newData = {
      ...resData,
      clone_from_id: data.id,
      id: '',
      name: `[clone]_${data.name}`,
    };
    await cloneScenario(newData);
    onSubmit();
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0, gap: 1 }}>
        <Box>
          <Sidebar title="UI" onMenuClick={handleClick} />
        </Box>
        <Box display={'flex'} flexDirection={'column'} flex={1}>
          <Box px={2}>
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
                onSubmit={handleSubmit(onSubmit)}
              >
                <SelectWithLabel
                  label={t('Type')}
                  size="small"
                  sx={{ minWidth: 160 }}
                  defaultValue={'scenario'}
                  options={SCENARIO_SEARCH_OPTIONS}
                  {...register('type')}
                />
                <InputWithLabel
                  label={t('Name')}
                  sx={{ minWidth: 320 }}
                  size="small"
                  placeholder={t('Please enter your search scenario name')}
                  onKeyDown={(e: any) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmit(onSubmit)();
                    }
                  }}
                  {...register('name')}
                />
                <Box
                  flex={1}
                  sx={{ alignSelf: 'stretch' }}
                  onClick={() => {
                    setMode(null);
                    setSelectedScenario(false);
                  }}
                />
                <IconButton
                  size="small"
                  onClick={() => {
                    setMode(null);
                    setSelectedScenario(false);
                    reset();
                  }}
                  sx={{
                    border: 1,
                    borderColor: COLORS.blueGrey[100],
                    width: 32,
                    height: 32,
                  }}
                >
                  <RestartAltIcon />
                </IconButton>
                <Button type="submit" variant="contained" size="small">
                  {t('Search')}
                </Button>
              </form>
            </Box>
          </Box>

          {/* List와 Editor를 감싸는 수평 Flex 컨테이너 */}
          <Box
            display={'flex'}
            flexDirection={'row'} // 수평 배치
            flexGrow={1} // 남은 세로 공간 모두 차지
            sx={{ minHeight: 0, overflow: 'hidden' }} // 스크롤은 자식에서 개별 처리
          >
            {/* 1. 시나리오 리스트 영역 */}
            <Box
              /*
               * 시나리오 리스트 영역: 편집 화면이 열려 있을 때 비율(예: 70%)로 공간을 차지하고,
               * 편집 화면이 없을 때는 가용 영역을 모두 사용.
               */
              flexGrow={selectedScenario ? 7 : 1}
              flexBasis={selectedScenario ? 0 : 'auto'}
              p={2}
              borderRight={selectedScenario ? 1 : 0}
              borderColor={COLORS.blueGrey[100]}
              sx={{
                overflow: 'auto',
                minWidth: '184px',
              }}
              onClick={() => {
                setMode(null);
                setSelectedScenario(false);
              }}
            >
              <Box
                mt={1.5}
                display={'grid'}
                gap={1.5}
                aria-label="Chunks"
                px={2}
                sx={{
                  gridTemplateColumns: 'repeat(auto-fit, minmax(252px, 1fr))',
                  gridAutoRows: '80px',
                  alignItems: 'stretch',
                }}
              >
                <Box
                  display={'flex'}
                  flexDirection={'column'}
                  sx={{
                    border: '2px dashed',
                    borderColor: COLORS.blueGrey[100],
                    borderRadius: 2,
                    cursor: 'pointer',
                    height: '100%',
                  }}
                  justifyContent={'center'}
                  alignItems={'center'}
                  gap={0.5}
                  onClick={() => {
                    handleAddScenario();
                  }}
                >
                  <AddCircle sx={{ color: 'primary.main' }} />
                  <Typography
                    fontSize={14}
                    fontWeight={500}
                    color="primary.main"
                  >
                    {t('New Job')}
                  </Typography>
                </Box>
                {scenarios.map((data: any, index: any) => (
                  <Fragment key={index}>
                    <ScenarioCard
                      scenario={data}
                      selected={selectedScenarioId === (data.id ?? '')}
                      onSelect={handleSelectScenario}
                      onEdit={handleEditScenario}
                      onDelete={handleDeleteScenario}
                      onMove={handleMoveScenario}
                      onClone={handleCloneScenario}
                    />
                  </Fragment>
                ))}
              </Box>
            </Box>
            {/* // 1. 시나리오 리스트 영역 끝 */}

            {/* 2. 편집 화면 영역 (selectedScenario가 true일 때만 렌더링) */}
            {selectedScenario && (
              <Box
                flexGrow={3}
                flexBasis={0}
                display={'flex'}
                p={2}
                gap={2}
                sx={{ minHeight: 0 }}
              >
                {/* 전체 Edit Data 컨테이너 */}
                <Box flex={1} display={'flex'} flexDirection={'column'} gap={1}>
                  {/* "Edit Data" 타이틀 */}
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      fontSize={14}
                      fontWeight={500}
                      color="text.primary"
                    >
                      {t('Edit Data')}
                    </Typography>

                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        handleMoveUIPathScenario(scenario);
                      }}
                    >
                      {t('UIPath')}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        handleMoveScenario(scenario);
                      }}
                    >
                      {t('Edit')}
                    </Button>
                  </Box>
                  {/* 편집 필드 컨테이너 */}
                  <Box
                    flex={1}
                    border={2}
                    borderColor={'primary.main'}
                    borderRadius={2}
                    display={'flex'}
                    flexDirection={'column'}
                    sx={{ minHeight: 0 }} // Flex 아이템으로서 최소 높이 보장
                  >
                    <form
                      onSubmit={handleFormSubmit(onFormSubmit)}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        flexGrow: 1,
                        minHeight: 0,
                      }}
                    >
                      {/* 상단 편집 필드 (Title, Content, Attach File) */}
                      <Box
                        flex={1}
                        display={'flex'}
                        flexDirection={'column'}
                        gap={2}
                        p={2}
                        sx={{
                          borderRadius: '8px 8px 0px 0px',
                          background:
                            'linear-gradient(180deg, #FFF 0%, #F7F6FF 100%)',
                          overflow: 'auto',
                        }}
                      >
                        <Controller
                          name="name"
                          control={control}
                          render={({ field }) => (
                            <InputWithLabel
                              {...field}
                              fullWidth
                              disabled={mode === 'create' ? false : true}
                              label={`${t('Name')} *`}
                              size="medium"
                              placeholder={t(
                                'Please enter your search scenario name',
                              )}
                              sx={{ mb: 2 }}
                              onChange={(e: any) => {
                                field.onChange(e);
                                handleDataChange('name', e.target.value);
                              }}
                            />
                          )}
                        />
                        <Controller
                          name="description"
                          control={control}
                          render={({ field }) => (
                            <InputWithLabel
                              {...field}
                              multiline
                              fullWidth
                              label={t('Description')}
                              size="medium"
                              placeholder={t(
                                'Please enter your search scenario description',
                              )}
                              sx={{
                                mb: 2,
                                '& .MuiInputBase-inputMultiline': {
                                  padding: 0,
                                },
                              }}
                              onChange={(e: any) => {
                                field.onChange(e);
                                handleDataChange('description', e.target.value);
                              }}
                            />
                          )}
                        />
                        {scenario?.id && (
                          <>
                            <InputWithLabel
                              label={t('Last Used Date')}
                              InputProps={{
                                readOnly: true,
                              }}
                              sx={{ mb: 2 }}
                              {...formRegister('last_used_at')}
                            />

                            <Box
                              display="flex"
                              alignItems="flex-end"
                              gap={2}
                              sx={{ mb: 2 }}
                            >
                              <Box flex={1}>
                                <Typography
                                  fontSize={14}
                                  fontWeight={700}
                                  color="text.primary"
                                  mb={0.5}
                                >
                                  {t('Latest Version')}
                                </Typography>
                                <Box
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  height={40}
                                  border="1px solid #000"
                                  borderRadius="8px"
                                  bgcolor="#fff"
                                >
                                  <Typography
                                    fontSize={18}
                                    fontWeight={700}
                                    color="text.disabled"
                                  >
                                    {scenario.ltst_ver_id}
                                  </Typography>
                                </Box>
                              </Box>

                              <Box flex={1}>
                                <Typography
                                  fontSize={14}
                                  fontWeight={700}
                                  color="text.primary"
                                  mb={0.5}
                                >
                                  {t('Deploy Version')}
                                </Typography>
                                <Box
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  height={40}
                                  border="1px solid #000"
                                  borderRadius="8px"
                                  bgcolor="#fff"
                                >
                                  <Typography
                                    fontSize={18}
                                    fontWeight={700}
                                    color="text.disabled"
                                  >
                                    {scenario.depn_ver_id}
                                  </Typography>
                                </Box>
                              </Box>

                              {scenario.ltst_ver_id && (
                                <Button
                                  variant="contained"
                                  onClick={() =>
                                    handleVersionViewScenario(scenario)
                                  }
                                  sx={{
                                    minWidth: 40,
                                    height: 32,
                                    mb: 0.25,
                                  }}
                                >
                                  <BuildIcon />
                                </Button>
                              )}
                            </Box>
                          </>
                        )}
                      </Box>

                      {/* 하단 날짜 및 SAVE 버튼 영역 */}
                      <Box
                        display={'flex'}
                        justifyContent={'space-between'}
                        alignItems={'center'}
                        p={2}
                        borderTop={1}
                        borderColor={COLORS.blueGrey[100]}
                        sx={{
                          borderRadius: '0px 0px 8px 8px',
                          backgroundColor: COLORS.blueGrey[50],
                        }}
                      >
                        {/* 좌측 날짜 */}
                        <Typography variant="caption" color="text.secondary">
                          {format(new Date(), 'yyyy-MM-dd HH:mm:ss')}
                        </Typography>

                        {/* 우측 버튼 그룹 */}
                        <Box display="flex" gap={1}>
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSaveScenario}
                          >
                            {t('SAVE')}
                          </Button>

                          <Button
                            type="button"
                            variant="contained"
                            color="inherit"
                            onClick={() => {
                              setMode(null);
                              setSelectedScenario(false);
                            }}
                          >
                            {t('CLOSE')}
                          </Button>
                        </Box>
                      </Box>
                    </form>
                  </Box>
                </Box>
              </Box>
            )}
            {/* // 2. 편집 화면 영역 끝 */}
          </Box>
        </Box>
      </Box>
      {/* // List와 Editor를 감싸는 수평 Flex 컨테이너 끝 */}
    </Box>
  );
};

export default ScenarioList;
