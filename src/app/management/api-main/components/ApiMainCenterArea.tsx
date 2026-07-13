'use client';

import { Box, Grid, Typography, Drawer } from '@mui/material';
import { useTranslation } from 'react-i18next';
import React, { useEffect } from 'react';

import { useApiMainStore } from '../utils/apiMainStore';

import useAlert from '@/lib/hooks/useAlert';
import SectionArea from '@/components/common/SectionArea';
import { useRouterState, RouterProvider } from '@/context/RouterContext';
import RouterViewer from '@/components/RouterBuilder/RouterViewer';
import RouteBuider from '@/components/RouterBuilder/RouterBuilder';
import { ApiMainRightSection } from '@/app/management/api-main/components/ApiMainRightArea';
import { COLORS } from '@/lib/constants/color';

const RouterStyle = () => {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
                .react-flow__edge-path {
                    stroke: #cbd5e1 !important;
                    stroke-dasharray: 0 !important;
                    stroke-dashoffset: 0 !important;
                    animation: none !important;
                }
                .react-flow__edge.animated path {
                    stroke: #cbd5e1 !important;
                    animation: none !important;
                    stroke-dasharray: 0 !important;
                }
                .react-flow__arrowhead,
                .react-flow__arrowhead path,
                .react-flow__arrowhead polyline,
                .react-flow__arrowhead polygon {
                    fill: #cbd5e1 !important;
                    stroke: #cbd5e1 !important;
                }
                .react-flow__edge marker path, 
                .react-flow__edge marker polyline, 
                .react-flow__edge marker polygon {
                    fill: #cbd5e1 !important;
                    stroke: #cbd5e1 !important;
                }
                .react-flow__handle {
                    background-color: #cbd5e1 !important;
                    border-color: white !important;
                }
                .react-flow__handle:hover {
                    background-color: #94a3b8 !important;
                }
                /* Edge Selection Highlight */
                .react-flow__edge.selected .react-flow__edge-path {
                    stroke: #2563eb !important;
                    stroke-width: 3 !important;
                }
                .react-flow__edge.selected .react-flow__arrowhead path,
                .react-flow__edge.selected .react-flow__arrowhead polyline,
                .react-flow__edge.selected .react-flow__arrowhead polygon,
                .react-flow__edge.selected marker path {
                    fill: #2563eb !important;
                    stroke: #2563eb !important;
                }
            `,
      }}
    />
  );
};

const RouterBuilder = ({
  setLoading,
}: {
  setLoading?: (loading: boolean) => void;
}) => {
  const { t } = useTranslation();
  const { isLoading } = useRouterState();

  useEffect(() => {
    if (setLoading) {
      setLoading(isLoading);
    }
  }, [isLoading, setLoading]);

  return (
    <>
      {isLoading && !setLoading && (
        <Box
          sx={{
            position: 'relative',
            height: '100%',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(255,255,255,0.7)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography
            variant="h6"
            sx={{ fontWeight: 800, color: 'primary.main' }}
          >
            {t('Loading Router')}...
          </Typography>
          <Box
            sx={{
              width: '200px',
              height: '4px',
              bgcolor: 'grey.200',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                bgcolor: 'primary.main',
                animation: 'loading 1.5s infinite linear',
                '@keyframes loading': {
                  '0%': { transform: 'translateX(-100%)' },
                  '100%': { transform: 'translateX(100%)' },
                },
              }}
            />
          </Box>
        </Box>
      )}
      <RouterViewer />
    </>
  );
};

export default function CenterArea({
  api_info,
  user_qt,
  prmt_id,
  previewApi,
  clearApiInfo,
  setLoading,
  onReloadAll,
  hasUnsavedChanges,
  setHasUnsavedChanges,
}: {
  api_info: any;
  user_qt: any;
  prmt_id: any;
  previewApi?: (apiId: string) => void;
  clearApiInfo?: () => void;
  setLoading?: (loading: boolean) => void;
  onReloadAll?: () => void;
  hasUnsavedChanges?: boolean;
  setHasUnsavedChanges?: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { t } = useTranslation();
  const { showConfirm } = useAlert();
  const isRouteMode = useApiMainStore((s) => s.isRouteMode);
  const isShowMainRightSection = useApiMainStore(
    (s) => s.isShowMainRightSection,
  );
  const setShowMainRightSection = useApiMainStore(
    (s) => s.setShowMainRightSection,
  );
  // const [showCenter, setShowCenter] = useState(true);

  const handleCloseSection = async () => {
    if (hasUnsavedChanges) {
      const isConfirmed = await showConfirm(
        t('Unsaved Changes'),
        t('You have unsaved changes. Do you want to discard them?'),
      );
      if (!isConfirmed) {
        return;
      }
      if (setHasUnsavedChanges) {
        setHasUnsavedChanges(false);
      }
    }
    setShowMainRightSection(false);
    if (clearApiInfo) {
      clearApiInfo();
    }
  };

  return (
    <>
      <Grid
        size="grow"
        sx={{
          height: '100%',
        }}
      >
        {!isRouteMode ? (
          <SectionArea>
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  flex: 1,
                  mb: 1,
                  overflow: 'hidden',
                }}
              >
                <RouterStyle />
                <RouterProvider>
                  <RouterBuilder setLoading={setLoading} />
                </RouterProvider>
              </Box>
            </Box>
          </SectionArea>
        ) : (
          <SectionArea
            sx={{
              position: 'relative',
              '& > div': {
                width: '100%',
                height: '100%',
              },
            }}
          >
            <RouterProvider>
              <RouteBuider previewApi={previewApi} setLoading={setLoading} />
            </RouterProvider>
            <Drawer
              anchor="right"
              variant="temporary"
              transitionDuration={0}
              open={isShowMainRightSection}
              onClose={handleCloseSection}
              disablePortal
              slotProps={{
                root: {
                  sx: {
                    position: 'absolute',
                    zIndex: 1200,
                    '& .MuiPaper-root': {
                      position: 'absolute',
                      width: 1200,
                      height: '100%',
                      borderTopRightRadius: 4,
                      borderBottomRightRadius: 4,
                    },
                  },
                },
                backdrop: {
                  sx: {
                    position: 'absolute',
                    '& .MuiPaper-root': {
                      position: 'absolute',
                      width: 1200,
                      height: '100%',
                    },
                    borderRadius: 1,
                  },
                },
              }}
              sx={{
                position: 'absolute',
                '& .MuiPaper-root': {
                  position: 'absolute',
                  width: 1200,
                  height: '100%',
                },
              }}
            >
              <Box
                sx={{
                  p: 1.5,
                  height: '100%',
                  borderLeft: 1,
                  borderColor: COLORS.grey[300],
                  bgcolor: 'background.paper',
                }}
              >
                <ApiMainRightSection
                  handleCloseSection={handleCloseSection}
                  api_info={api_info}
                  user_qt={user_qt}
                  prmt_id={prmt_id}
                  setLoading={setLoading}
                  onReloadAll={onReloadAll}
                  hasUnsavedChanges={hasUnsavedChanges || false}
                  setHasUnsavedChanges={setHasUnsavedChanges || (() => {})}
                />
              </Box>
            </Drawer>
          </SectionArea>
        )}
      </Grid>
    </>
  );
}
