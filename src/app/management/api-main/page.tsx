'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Button, Stack, Grid } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';

import LeftArea from './components/ApiMainLeftArea';
import CenterArea from './components/ApiMainCenterArea';
import RightArea from './components/ApiMainRightArea';
import { useApiMainStore } from './utils/apiMainStore';

import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { apiMainService } from '@/lib/api/services/apiMainService';
import { ApiMainApiInfo } from '@/lib/types/apiMain';

export default function Main() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Store selectors
  const isRouteMode = useApiMainStore((s) => s.isRouteMode);
  const apiIdStore = useApiMainStore((s) => s.apiId);
  const userQuestionStore = useApiMainStore((s) => s.userQuestion);
  const paramSetIdStore = useApiMainStore((s) => s.paramSetId);
  const isFromOtherUIStore = useApiMainStore((s) => s.isFromOtherUI);
  const savedRouter = useApiMainStore((s) => s.savedRouter);

  // Store actions
  const resetApiMainParams = useApiMainStore((s) => s.resetApiMainParams);
  const resetIsFromOtherUI = useApiMainStore((s) => s.resetIsFromOtherUI);

  // Local state
  const [streamCode, setStreamCode] = useState<string>();
  const [moduleCode, setModuleCode] = useState<string>();
  const [programId, setProgramId] = useState<string>();

  const [apiId, setApiId] = useState<string>('');
  const [userQt, setUserQt] = useState<string | null>(null);
  const [prmtId, setPrmtId] = useState<string | null>(null);
  const [isFromOtherUI, setIsFromOtherUI] = useState(false);

  const [apiInfo, setApiInfo] = useState<ApiMainApiInfo | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const isInitRef = useRef(false);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const loadApiInfo = useCallback(async (targetApiId: string) => {
    if (!targetApiId) return;
    setLoading(true);
    try {
      const res = await apiMainService.getApiInfo(targetApiId);
      if (res && res.dto_lst?.[0]) {
        const dto = res.dto_lst[0];
        setStreamCode(dto.strm_cd);
        setModuleCode(dto.mod_cd);
        setProgramId(dto.api_pgm_nr);
        setApiInfo(res);
      }
    } catch (error) {
      console.error('Failed to load API info:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const reloadAll = useCallback(async () => {
    if (!apiId) return;
    await loadApiInfo(apiId);
  }, [apiId, loadApiInfo]);

  const loadPreviewApiInfo = useCallback(async (targetApiId: string) => {
    if (!targetApiId) return;
    setLoading(true);
    try {
      const res = await apiMainService.getApiInfo(targetApiId);
      if (res && res.dto_lst?.[0]) {
        setApiInfo(res);
      }
    } catch (error) {
      console.error('Failed to load API info:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearApiInfo = useCallback(() => {
    setApiInfo(null);
  }, []);

  // Combined Initialization & Synchronization
  useEffect(() => {
    if (isInitRef.current) return;
    isInitRef.current = true;

    if (isFromOtherUIStore) {
      // Consume the one-time signal immediately to ensure clean navigation state
      resetIsFromOtherUI();

      setIsFromOtherUI(true);

      setApiId(apiIdStore || '');
      setUserQt(userQuestionStore || null);
      setPrmtId(paramSetIdStore || null);

      if (isRouteMode && savedRouter) {
        setStreamCode(savedRouter.stream);
        setModuleCode(savedRouter.module);
        setProgramId(savedRouter.pageTitle);
      } else if (apiIdStore) {
        loadApiInfo(apiIdStore);
      }
    } else {
      // If not from other UI (e.g. from main menu), ALWAYS reset to clean state
      resetApiMainParams();
      setApiId('');
      setUserQt(null);
      setPrmtId(null);
      setIsFromOtherUI(false);
    }

    setIsLoaded(true);
  }, [
    isFromOtherUIStore,
    isRouteMode,
    apiIdStore,
    userQuestionStore,
    paramSetIdStore,
    savedRouter,
    resetApiMainParams,
    resetIsFromOtherUI,
    loadApiInfo,
  ]);

  const selectedApi = useCallback(
    (newApiId: string) => {
      setApiId(newApiId);
      loadApiInfo(newApiId);
      // Ensure we switch to API info view when an individual API is selected
      if (isRouteMode) {
        useApiMainStore.getState().setRouteMode(false);
      }
    },
    [loadApiInfo, isRouteMode],
  );

  const previewApi = useCallback(
    (newApiId: string) => {
      setApiId(newApiId);
      loadPreviewApiInfo(newApiId);
    },
    [loadPreviewApiInfo],
  );

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} zIndex={10000} />
      <Stack sx={{ height: '100%' }}>
        {isFromOtherUI && (
          <Box sx={{ px: 0, pb: 1.5, pt: 0 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => router.back()}
            >
              {t('Back')}
            </Button>
          </Box>
        )}
        <Grid container sx={{ flexGrow: 1, minHeight: 0, gap: 1 }}>
          <LeftArea
            streamParam={streamCode}
            moduleParam={moduleCode}
            programParam={programId}
            api_defn_id={apiId}
            selectedApi={selectedApi}
            hasUnsavedChanges={hasUnsavedChanges}
          />
          {isLoaded &&
            (isRouteMode ? (
              <CenterArea
                api_info={apiInfo}
                user_qt={userQt}
                prmt_id={prmtId}
                previewApi={previewApi}
                clearApiInfo={clearApiInfo}
                setLoading={setLoading}
                onReloadAll={reloadAll}
                hasUnsavedChanges={hasUnsavedChanges}
                setHasUnsavedChanges={setHasUnsavedChanges}
              />
            ) : (
              <RightArea
                api_info={apiInfo}
                user_qt={userQt}
                prmt_id={prmtId}
                setLoading={setLoading}
                onReloadAll={reloadAll}
                hasUnsavedChanges={hasUnsavedChanges}
                setHasUnsavedChanges={setHasUnsavedChanges}
              />
            ))}
        </Grid>
      </Stack>
    </Box>
  );
}
